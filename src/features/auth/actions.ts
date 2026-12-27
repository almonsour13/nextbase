"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { signIn, signOut } from "@/auth";
import { hashPassword, verifyPassword } from "@/features/auth/password";
import {
    createPasswordResetLink,
    resetPassword,
} from "@/features/auth/password-reset";
import { getResetLinkSender } from "@/features/auth/reset-sender";
import {
    changePasswordSchema,
    emailSchema,
    loginSchema,
    registerSchema,
    resetPasswordSchema,
} from "@/features/auth/schemas";
import type { ActionState } from "@/lib/action-state";
import { runAction } from "@/server/infrastructure/actions/run-action";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";
import { describeError, logger } from "@/server/infrastructure/logging/logger";
import { prisma } from "@/server/infrastructure/prisma/client";
import {
    clientIp,
    consumeRateLimit,
} from "@/server/infrastructure/security/rate-limit";

const HOUR_MS = 60 * 60 * 1000;
const TOO_MANY = "Too many attempts. Wait a few minutes and try again.";

export async function googleSignInAction() {
    try {
        await signIn("google", { redirectTo: "/dashboard" });
    } catch (error) {
        if (error instanceof AuthError) {
            redirect("/login?error=OAuthSignin");
        }
        throw error;
    }
}

export async function signOutAction() {
    await signOut({ redirectTo: "/login" });
}

export async function loginAction(formData: FormData): Promise<ActionState> {
    return runAction("auth.login", async () => {
        const parsed = loginSchema.safeParse(Object.fromEntries(formData));
        if (!parsed.success)
            return {
                ok: false,
                error: "Enter a valid email address and password.",
            };

        try {
            await signIn("credentials", {
                ...parsed.data,
                redirectTo: "/dashboard",
            });
        } catch (error) {
            // Other Auth.js errors (such as a database failure) are logged by runAction.
            if (error instanceof CredentialsSignin) {
                return {
                    ok: false,
                    error:
                        error.code === "rate_limited"
                            ? TOO_MANY
                            : "The email or password is incorrect, or the account is not active.",
                };
            }
            throw error;
        }

        return { ok: true };
    });
}

export async function registerAction(formData: FormData): Promise<ActionState> {
    return runAction("auth.register", async () => {
        const data = registerSchema.parse(Object.fromEntries(formData));
        if (
            !consumeRateLimit(
                `register:${clientIp(await headers())}`,
                20,
                HOUR_MS,
            )
        ) {
            return { ok: false, error: TOO_MANY };
        }

        const existing = await prisma.user.findUnique({
            where: { email: data.email },
            select: { id: true },
        });
        if (existing)
            throw new AppError(
                "An account with this email already exists.",
                "CONFLICT",
                409,
            );

        // Only these fields are written, so a crafted request cannot choose a role.
        await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash: await hashPassword(data.password),
            },
        });

        redirect("/login?registered=1");
    });
}

export async function forgotPasswordAction(
    formData: FormData,
): Promise<ActionState> {
    return runAction("auth.forgot_password", async () => {
        const email = emailSchema.parse(formData.get("email"));
        const send = getResetLinkSender();
        if (!send)
            return {
                ok: false,
                error: "Password reset by email is not set up. Contact an administrator.",
            };
        if (
            !consumeRateLimit(
                `forgot:${clientIp(await headers())}:${email}`,
                3,
                HOUR_MS,
            )
        ) {
            return { ok: false, error: TOO_MANY };
        }

        // Runs after the response so timing does not reveal whether the account exists.
        after(async () => {
            try {
                const user = await prisma.user.findUnique({
                    where: { email },
                    select: { id: true, status: true },
                });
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

        return {
            ok: true,
            message:
                "If an active account uses that email, a reset link is on its way.",
        };
    });
}

export async function resetPasswordAction(
    formData: FormData,
): Promise<ActionState> {
    return runAction("auth.reset_password", async () => {
        const data = resetPasswordSchema.parse(Object.fromEntries(formData));
        if (
            !consumeRateLimit(`reset:${clientIp(await headers())}`, 10, HOUR_MS)
        ) {
            return { ok: false, error: TOO_MANY };
        }

        await resetPassword(data.token, data.password);
        redirect("/login?reset=1");
    });
}

export async function changePasswordAction(
    formData: FormData,
): Promise<ActionState> {
    return runAction("auth.change_password", async () => {
        const { id } = await requireUser();
        const data = changePasswordSchema.parse(Object.fromEntries(formData));
        if (!consumeRateLimit(`change-password:${id}`, 5, HOUR_MS))
            return { ok: false, error: TOO_MANY };

        const user = await prisma.user.findUniqueOrThrow({
            where: { id },
            select: { passwordHash: true },
        });
        if (
            !user.passwordHash ||
            !(await verifyPassword(data.currentPassword, user.passwordHash))
        ) {
            return { ok: false, error: "Your current password is incorrect." };
        }

        await prisma.$transaction([
            prisma.user.update({
                where: { id },
                data: {
                    passwordHash: await hashPassword(data.password),
                    sessionVersion: { increment: 1 },
                },
            }),
            prisma.passwordResetToken.deleteMany({ where: { userId: id } }),
            prisma.auditEvent.create({
                data: {
                    actorId: id,
                    action: "account.password_changed",
                    resourceType: "user",
                    resourceId: id,
                },
            }),
        ]);

        // The new session version ends every session, including this one.
        await signOut({ redirectTo: "/login?changed=1" });
        return { ok: true };
    });
}
