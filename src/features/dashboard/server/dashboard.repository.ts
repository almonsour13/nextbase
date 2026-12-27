import "server-only";

import { prisma } from "@/server/infrastructure/prisma/client";

export const findAccessSummary = (userId: string) =>
    prisma.user.findUnique({
        where: { id: userId },
        select: {
            createdAt: true,
            emailVerified: true,
            roles: {
                orderBy: { assignedAt: "asc" },
                select: {
                    role: {
                        select: {
                            id: true,
                            name: true,
                            permissions: {
                                select: {
                                    permission: { select: { key: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
    });
