import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

export const findPermissionsWithRoleCount = () =>
    prisma.permission.findMany({
        orderBy: [{ category: "asc" }, { name: "asc" }],
        include: {
            _count: { select: { roles: true } },
            roles: { select: { role: { select: { id: true, name: true } } } },
        },
    });

export const findAllPermissions = () =>
    prisma.permission.findMany({
        orderBy: [{ category: "asc" }, { name: "asc" }],
    });

export const findPermission = (id: string) =>
    prisma.permission.findUnique({ where: { id } });

export const findCategories = () =>
    prisma.permission.findMany({
        distinct: ["category"],
        select: { category: true },
        orderBy: { category: "asc" },
    });

export const findCategoryIgnoringCase = (category: string) =>
    prisma.permission.findFirst({
        where: { category: { equals: category, mode: "insensitive" } },
        select: { category: true },
    });

export const insertPermission = (
    tx: Prisma.TransactionClient,
    data: Prisma.PermissionCreateInput,
) => tx.permission.create({ data });

export const savePermission = (
    tx: Prisma.TransactionClient,
    id: string,
    data: Prisma.PermissionUpdateInput,
) => tx.permission.update({ where: { id }, data });

export const removePermission = (tx: Prisma.TransactionClient, id: string) =>
    tx.permission.delete({ where: { id } });
