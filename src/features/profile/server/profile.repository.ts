import "server-only";

import { prisma } from "@/server/infrastructure/prisma/client";

export const findPasswordHash = (id: string) =>
    prisma.user.findUniqueOrThrow({
        where: { id },
        select: { passwordHash: true },
    });

export const updateName = (id: string, name: string) =>
    prisma.user.update({
        where: { id },
        data: { name },
        select: { id: true, name: true, email: true },
    });
