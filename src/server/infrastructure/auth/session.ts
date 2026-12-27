import "server-only";

import { prisma } from "@/server/infrastructure/prisma/client";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Sessions are JWT cookies, so each one is checked against the database: the
 * account must still exist, be active, and have the same session version.
 * Returns the current version, or null when the session must be rejected.
 */
export async function getValidSessionVersion(
    userId: string,
    tokenVersion?: number,
): Promise<number | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { status: true, sessionVersion: true },
    });

    if (!user || user.status !== "ACTIVE") return null;
    if (tokenVersion !== undefined && tokenVersion !== user.sessionVersion)
        return null;

    return user.sessionVersion;
}
