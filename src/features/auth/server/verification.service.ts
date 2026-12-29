import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { getServerEnv } from "@/config/env";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { getEmailSender } from "@/server/infrastructure/email";
import { AppError } from "@/server/infrastructure/http/errors";
import { prisma } from "@/server/infrastructure/prisma/client";
import { consumeRateLimit } from "@/server/infrastructure/security/rate-limit";

const EXPIRY_HOURS = 24;
const PREFIX = "verify-email:";

const hashToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");

/** Emails a single-use link bound to this account and address. */
export async function sendVerificationEmail(userId: string, email: string) {
    const send = getEmailSender();
    if (!send) return false;

    const token = randomBytes(32).toString("base64url");
    const identifier = `${PREFIX}${userId}:${email}`;
    await prisma.$transaction([
        prisma.verificationToken.deleteMany({
            where: { identifier: { startsWith: `${PREFIX}${userId}:` } },
        }),
        prisma.verificationToken.create({
            data: {
                identifier,
                token: hashToken(token),
                expires: new Date(Date.now() + EXPIRY_HOURS * 3_600_000),
            },
        }),
    ]);

    const link = new URL(
        `/verify-email?token=${token}`,
        getServerEnv().APP_URL,
    );
    await send({
        to: email,
        subject: "Verify your email address",
        text: `Confirm this address within ${EXPIRY_HOURS} hours:\n\n${link}\n\nIf you did not create this account, ignore this email.`,
    });
    return true;
}

export async function requestEmailVerification() {
    const { id, email, emailVerified } = await requireUser();
    if (!email || emailVerified) return;
    if (!consumeRateLimit(`verify-email:${id}`, 3, 3_600_000))
        throw new AppError(
            "Too many attempts. Wait a few minutes and try again.",
            "RATE_LIMITED",
            429,
        );
    if (!(await sendVerificationEmail(id, email)))
        throw new AppError(
            "Email is not set up. Contact an administrator.",
            "EMAIL_UNAVAILABLE",
            503,
        );
}

export async function verifyEmail(token: string) {
    const invalid = new AppError(
        "This link is invalid or has expired. Request a new one.",
        "INVALID_VERIFICATION_TOKEN",
        400,
    );
    const hashed = hashToken(token);

    await prisma.$transaction(async (tx) => {
        const record = await tx.verificationToken.findUnique({
            where: { token: hashed },
        });
        if (
            !record?.identifier.startsWith(PREFIX) ||
            record.expires <= new Date()
        )
            throw invalid;

        // Deleting first makes the link single-use under concurrent requests.
        const used = await tx.verificationToken.deleteMany({
            where: { token: hashed },
        });
        const rest = record.identifier.slice(PREFIX.length);
        const separator = rest.indexOf(":");
        // The address must still be the one the link was sent to.
        const updated = await tx.user.updateMany({
            where: {
                id: rest.slice(0, separator),
                email: rest.slice(separator + 1),
                status: "ACTIVE",
            },
            data: { emailVerified: new Date() },
        });
        if (used.count !== 1 || updated.count !== 1) throw invalid;
    });
}
