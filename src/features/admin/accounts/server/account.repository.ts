import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

/** The only account fields that leave this feature. Never add passwordHash. */
export const accountSelect = {
    id: true,
    name: true,
    email: true,
    accountRole: true,
    status: true,
    createdAt: true,
    lastLoginAt: true,
    roles: {
        select: { role: { select: { name: true } } },
        orderBy: { role: { name: "asc" } },
    },
} satisfies Prisma.UserSelect;

export function findAccountPage(
    where: Prisma.UserWhereInput,
    skip: number,
    take: number,
    orderBy: Prisma.UserOrderByWithRelationInput[] = [
        { createdAt: "desc" },
        { id: "desc" },
    ],
) {
    return Promise.all([
        prisma.user.findMany({
            where,
            select: accountSelect,
            orderBy,
            skip,
            take,
        }),
        prisma.user.count({ where }),
    ]);
}

export const findAccountWithRoles = (id: string) =>
    prisma.user.findUnique({
        where: { id },
        select: {
            ...accountSelect,
            roles: {
                select: {
                    role: { select: { id: true, key: true, name: true } },
                },
            },
        },
    });

export const countAccounts = (where: Prisma.UserWhereInput) =>
    prisma.user.count({ where });

export const findNewestAccounts = (take: number, roles: ("ADMIN" | "USER")[]) =>
    prisma.user.findMany({
        where: { accountRole: { in: roles } },
        select: accountSelect,
        orderBy: { createdAt: "desc" },
        take,
    });

export const findAccountIdByEmail = (email: string) =>
    prisma.user.findUnique({ where: { email }, select: { id: true } });

export const findAccount = (db: Prisma.TransactionClient, id: string) =>
    db.user.findUnique({ where: { id }, select: accountSelect });
