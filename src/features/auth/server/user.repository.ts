import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

export const findUserIdByEmail = (email: string) =>
    prisma.user.findUnique({ where: { email }, select: { id: true } });

export const findUserStatusByEmail = (email: string) =>
    prisma.user.findUnique({
        where: { email },
        select: { id: true, status: true },
    });

export const insertUser = (data: Prisma.UserCreateInput) =>
    prisma.user.create({ data });

export const findPasswordHash = (id: string) =>
    prisma.user.findUniqueOrThrow({
        where: { id },
        select: { passwordHash: true },
    });

/** Ends every session, revokes reset links and records the change. */
export const replacePassword = (id: string, passwordHash: string) =>
    prisma.$transaction([
        prisma.user.update({
            where: { id },
            data: {
                passwordHash,
                mustChangePassword: false,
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
