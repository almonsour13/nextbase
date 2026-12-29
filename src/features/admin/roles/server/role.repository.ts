import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

export const findRolesWithCounts = () =>
    prisma.role.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { users: true, permissions: true } } },
    });

export const findRoleOptions = () =>
    prisma.role.findMany({
        where: { key: { not: "super_admin" } },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
    });

export const findRoleWithPermissions = (id: string) =>
    prisma.role.findUnique({
        where: { id },
        include: { permissions: true },
    });

export const findRoleDetail = (id: string) =>
    prisma.role.findUnique({
        where: { id },
        include: { permissions: { include: { permission: true } } },
    });

export const findRoleKey = (id: string) =>
    prisma.role.findUnique({ where: { id }, select: { key: true } });

export const insertRole = (
    tx: Prisma.TransactionClient,
    data: Prisma.RoleCreateInput,
) => tx.role.create({ data });

export async function saveRole(
    tx: Prisma.TransactionClient,
    roleId: string,
    data: { name: string; description: string | null },
    permissionIds: string[],
) {
    await tx.role.update({ where: { id: roleId }, data });
    await tx.rolePermission.deleteMany({
        where: { roleId, permissionId: { notIn: permissionIds } },
    });
    await tx.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
        skipDuplicates: true,
    });
}

export const removeRole = (tx: Prisma.TransactionClient, id: string) =>
    tx.role.delete({ where: { id } });

export const addUserRole = (
    tx: Prisma.TransactionClient,
    userId: string,
    roleId: string,
) =>
    tx.userRole.upsert({
        where: { userId_roleId: { userId, roleId } },
        create: { userId, roleId },
        update: {},
    });

export const removeUserRole = (
    tx: Prisma.TransactionClient,
    userId: string,
    roleId: string,
) => tx.userRole.deleteMany({ where: { userId, roleId } });
