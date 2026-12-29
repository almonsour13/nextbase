import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { getServerEnv } from "@/config/env";
import { hashPassword } from "@/server/infrastructure/auth/password";
import { AppError } from "@/server/infrastructure/http/errors";
import { prisma } from "@/server/infrastructure/prisma/client";

export const RESET_TOKEN_MINUTES = 60;

const hashToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");

/** Creates a single-use link and invalidates any earlier one for the account. */
export async function createPasswordResetLink(userId: string): Promise<string> {
    const token = randomBytes(32).toString("base64url");

    await prisma.$transaction([
        prisma.passwordResetToken.deleteMany({ where: { userId } }),
        prisma.passwordResetToken.create({
            data: {
                userId,
                tokenHash: hashToken(token),
                expiresAt: new Date(Date.now() + RESET_TOKEN_MINUTES * 60_000),
            },
        }),
    ]);

    // Built from configuration, never from the request's Host header.
    return new URL(
        `/reset-password?token=${token}`,
        getServerEnv().APP_URL,
    ).toString();
}

export async function resetPassword(token: string, password: string) {
    const tokenHash = hashToken(token);
    const passwordHash = await hashPassword(password);
    const invalid = () =>
        new AppError(
            "This reset link is invalid or has expired. Request a new one.",
            "INVALID_RESET_TOKEN",
            400,
        );

    await prisma.$transaction(async (tx) => {
        const record = await tx.passwordResetToken.findUnique({
            where: { tokenHash },
            include: { user: { select: { status: true } } },
        });
        if (
            !record ||
            record.expiresAt <= new Date() ||
            record.user.status !== "ACTIVE"
        )
            throw invalid();

        // Deleting first means a concurrent request cannot reuse the token.
        const claimed = await tx.passwordResetToken.deleteMany({
            where: { tokenHash },
        });
        if (claimed.count !== 1) throw invalid();

        await tx.user.update({
            where: { id: record.userId },
            data: {
                passwordHash,
                mustChangePassword: false,
                sessionVersion: { increment: 1 },
            },
        });
        await tx.auditEvent.create({
            data: {
                actorId: record.userId,
                action: "account.password_reset",
                resourceType: "user",
                resourceId: record.userId,
            },
        });
    });
}
