import "server-only";

import { findActivityArea } from "@/features/admin/activity/activity-labels";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

const PAGE_SIZE = 25;

export async function listActivity(page: number, area?: string) {
    await requireAdmin("activity.view");
    const where = {
        OR: findActivityArea(area)?.prefixes.map((prefix) => ({
            action: { startsWith: prefix },
        })),
    };
    const [events, total] = await Promise.all([
        prisma.auditEvent.findMany({
            where,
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
        prisma.auditEvent.count({ where }),
    ]);
    return { events, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
