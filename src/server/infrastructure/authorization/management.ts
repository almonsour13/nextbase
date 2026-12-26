import "server-only";

import { z } from "zod";

import { AppError } from "@/server/infrastructure/http/errors";
import { requirePermission } from "@/server/infrastructure/authorization/permissions";
import { prisma } from "@/server/infrastructure/prisma/client";

const keySchema = z.string().trim().min(2).max(120).regex(/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/);
const roleInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  key: keySchema,
  description: z.string().trim().max(240).optional(),
});
const permissionInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  key: keySchema,
  description: z.string().trim().max(240).optional(),
});
const roleUpdateSchema = roleInputSchema.partial().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");

async function protectLastManager(userId: string, roleId: string) {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { permissions: { select: { permission: { select: { key: true } } } } },
  });
  if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);

  const keys = role.permissions.map(({ permission }) => permission.key)
    .filter((key) => key === "users.manage" || key === "roles.manage");

  for (const key of keys) {
    const otherRole = await prisma.userRole.findFirst({
      where: { userId, roleId: { not: roleId }, role: { permissions: { some: { permission: { key } } } } },
      select: { userId: true },
    });
    if (otherRole) continue;

    const otherManager = await prisma.userRole.findFirst({
      where: { userId: { not: userId }, role: { permissions: { some: { permission: { key } } } } },
      select: { userId: true },
    });
    if (!otherManager) throw new AppError("This change would remove the last account with administrative access.", "LAST_ADMIN_PROTECTED", 409);
  }
}

export async function createRole(input: unknown) {
  await requirePermission("roles.manage");
  const data = roleInputSchema.parse(input);
  return prisma.role.create({ data: { ...data, description: data.description || null } });
}

export async function updateRole(roleId: string, input: unknown) {
  await requirePermission("roles.manage");
  const data = roleUpdateSchema.parse(input);
  return prisma.role.update({ where: { id: roleId }, data });
}

export async function deleteRole(roleId: string) {
  await requirePermission("roles.manage");
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { permissions: { select: { permission: { select: { key: true } } } } },
  });
  if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);
  if (role.permissions.some(({ permission }) => permission.key === "users.manage" || permission.key === "roles.manage")) {
    throw new AppError("Remove administrative permissions from this role before deleting it.", "PROTECTED_ROLE", 409);
  }
  return prisma.role.delete({ where: { id: roleId } });
}

export async function createPermission(input: unknown) {
  await requirePermission("roles.manage");
  const data = permissionInputSchema.parse(input);
  return prisma.permission.create({ data: { ...data, description: data.description || null } });
}

export async function deletePermission(permissionId: string) {
  await requirePermission("roles.manage");
  const permission = await prisma.permission.findUnique({ where: { id: permissionId }, select: { key: true } });
  if (!permission) throw new AppError("Permission not found.", "NOT_FOUND", 404);
  if (permission.key === "users.manage" || permission.key === "roles.manage") {
    throw new AppError("Core management permissions cannot be deleted.", "PROTECTED_PERMISSION", 409);
  }
  return prisma.permission.delete({ where: { id: permissionId } });
}

export async function grantPermissionToRole(roleId: string, permissionId: string) {
  await requirePermission("roles.manage");
  return prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId, permissionId } },
    create: { roleId, permissionId },
    update: {},
  });
}

export async function revokePermissionFromRole(roleId: string, permissionId: string) {
  const { userId } = await requirePermission("roles.manage");
  const permission = await prisma.permission.findUnique({ where: { id: permissionId }, select: { key: true } });
  if (!permission) throw new AppError("Permission not found.", "NOT_FOUND", 404);

  if (permission.key === "users.manage" || permission.key === "roles.manage") {
    const otherRole = await prisma.userRole.findFirst({
      where: { userId, roleId: { not: roleId }, role: { permissions: { some: { permissionId } } } },
      select: { userId: true },
    });
    const otherManager = await prisma.userRole.findFirst({
      where: { userId: { not: userId }, role: { permissions: { some: { permissionId } } } },
      select: { userId: true },
    });
    if (!otherRole && !otherManager) throw new AppError("This change would remove the last account with administrative access.", "LAST_ADMIN_PROTECTED", 409);
  }
  return prisma.rolePermission.deleteMany({ where: { roleId, permissionId } });
}

export async function assignRoleToUser(userId: string, roleId: string) {
  await requirePermission("users.manage");
  return prisma.userRole.upsert({
    where: { userId_roleId: { userId, roleId } },
    create: { userId, roleId },
    update: {},
  });
}

export async function removeRoleFromUser(userId: string, roleId: string) {
  await requirePermission("users.manage");
  await protectLastManager(userId, roleId);
  return prisma.userRole.deleteMany({ where: { userId, roleId } });
}
