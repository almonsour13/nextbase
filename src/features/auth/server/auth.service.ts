import "server-only";

import { CredentialsSignin } from "next-auth";
import { after } from "next/server";

import {
    changePasswordSchema,
    registerSchema,
    resetPasswordSchema,
} from "@/features/auth/schemas/auth.schema";
import { getResetLinkSender } from "@/features/auth/server/reset-sender";
import { sendVerificationEmail } from "@/features/auth/server/verification.service";
import * as repository from "@/features/auth/server/user.repository";
import { signIn, signOut } from "@/server/infrastructure/auth/auth";
import {
    hashPassword,
    verifyPassword,
} from "@/server/infrastructure/auth/password";
import {
    createPasswordResetLink,
    resetPassword,
} from "@/server/infrastructure/auth/password-reset";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { AppError, ConflictError } from "@/server/infrastructure/http/errors";
import { describeError, logger } from "@/server/infrastructure/logging/logger";
import {
    clientIp,
    consumeRateLimit,
} from "@/server/infrastructure/security/rate-limit";
import { emailSchema, loginSchema } from "@/shared/lib/validation";

const HOUR_MS = 30 * 1000;

const rateLimited = () =>
    new AppError(
        "Too many attempts. Wait a few minutes and try again.",
        "RATE_LIMITED",
        429,
    );

function limit(key: string, max: number) {
    if (!consumeRateLimit(key, max, HOUR_MS)) throw rateLimited();
}

/** Sets the session cookie on success. */
export async function login(input: unknown) {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success)
        throw new AppError(
            "Enter a valid email address and password.",
            "INVALID_INPUT",
            422,
        );

    try {
        await signIn("credentials", { ...parsed.data, redirect: false });
    } catch (error) {
        // Other Auth.js errors (such as a database failure) are logged by the API handler.
        if (!(error instanceof CredentialsSignin)) throw error;
        if (error.code === "rate_limited") throw rateLimited();
        throw new AppError(
            "The email or password is incorrect, or the account is not active.",
            "INVALID_CREDENTIALS",
            401,
        );
    }
}

export async function register(input: unknown, headers: Headers) {
    const data = registerSchema.parse(input);
    limit(`register:${clientIp(headers)}`, 20);

    if (await repository.findUserIdByEmail(data.email))
        throw new ConflictError("An account with this email already exists.");

    // Only these fields are written, so a crafted request cannot choose a role.
    const user = await repository.insertUser({
        name: data.name,
        email: data.email,
        passwordHash: await hashPassword(data.password),
    });

    // Sent after the response; a failed delivery must not fail registration.
    after(async () => {
        try {
            await sendVerificationEmail(user.id, data.email);
        } catch (error) {
            logger.error("Verification delivery failed", describeError(error));
        }
    });
}

export async function requestPasswordReset(
    input: { email?: unknown },
    headers: Headers,
) {
    const email = emailSchema.parse(input.email);
    const send = getResetLinkSender();
    if (!send)
        throw new AppError(
            "Password reset by email is not set up. Contact an administrator.",
            "RESET_UNAVAILABLE",
            503,
        );
    limit(`forgot:${clientIp(headers)}:${email}`, 3);

    // Runs after the response so timing does not reveal whether the account exists.
    after(async () => {
        try {
            const user = await repository.findUserStatusByEmail(email);
            if (user?.status !== "ACTIVE") return;
            await send({
                email,
                link: await createPasswordResetLink(user.id),
            });
        } catch (error) {
            logger.error(
                "Password reset delivery failed",
                describeError(error),
            );
        }
    });
}

export async function completePasswordReset(input: unknown, headers: Headers) {
    const data = resetPasswordSchema.parse(input);
    limit(`reset:${clientIp(headers)}`, 10);
    await resetPassword(data.token, data.password);
}

export async function changePassword(input: unknown) {
    const { id } = await requireUser();
    const data = changePasswordSchema.parse(input);
    limit(`change-password:${id}`, 5);

    const { passwordHash } = await repository.findPasswordHash(id);
    if (
        !passwordHash ||
        !(await verifyPassword(data.currentPassword, passwordHash))
    ) {
        throw new AppError(
            "Your current password is incorrect.",
            "INVALID_PASSWORD",
            400,
        );
    }

    await repository.replacePassword(id, await hashPassword(data.password));
    // The new session version ends every session, including this one.
    await signOut({ redirect: false });
}
