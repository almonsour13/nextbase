import "server-only";

import { signOut } from "@/server/infrastructure/auth/auth";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

/** A new session version invalidates every session, including this one. */
export async function signOutEverywhere() {
    const { id } = await requireUser();
    await prisma.$transaction([
        prisma.user.update({
            where: { id },
            data: { sessionVersion: { increment: 1 } },
        }),
        prisma.auditEvent.create({
            data: {
                actorId: id,
                action: "account.sessions_revoked",
                resourceType: "user",
                resourceId: id,
            },
        }),
    ]);
    await signOut({ redirect: false });
}
