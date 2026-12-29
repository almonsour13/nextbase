import "server-only";

import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

const PAGE_SIZE = 25;

export async function listActivity(page: number) {
    await requireAdmin();
    const [events, total] = await Promise.all([
        prisma.auditEvent.findMany({
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            select: {
                id: true,
                action: true,
                resourceType: true,
                createdAt: true,
                actor: { select: { name: true, email: true } },
            },
        }),
        prisma.auditEvent.count(),
    ]);
    return { events, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
