import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { requirePermission } from "@/server/infrastructure/authorization/permissions";
import { AppError } from "@/server/infrastructure/http/errors";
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
const roleUpdateSchema = roleInputSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update.",
);

async function withAudit<T>(
  actorId: string,
  action: string,
  resourceType: string,
  resourceId: string | null,
  metadata: Prisma.InputJsonObject,
  operation: (transaction: Prisma.TransactionClient) => Promise<T>,
) {
  return prisma.$transaction(async (transaction) => {
    const result = await operation(transaction);
    await transaction.auditEvent.create({
      data: { actorId, action, resourceType, resourceId, metadata },
    });
    return result;
  });
}

async function protectLastManager(userId: string, roleId: string) {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { permissions: { select: { permission: { select: { key: true } } } } },
  });
  if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);

  const keys = role.permissions
    .map(({ permission }) => permission.key)
    .filter((key) => key === "users.manage" || key === "roles.manage");

  for (const key of keys) {
    const otherRole = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId: { not: roleId },
        role: { permissions: { some: { permission: { key } } } },
      },
      select: { userId: true },
    });
    if (otherRole) continue;

    const otherManager = await prisma.userRole.findFirst({
      where: {
        userId: { not: userId },
        role: { permissions: { some: { permission: { key } } } },
      },
      select: { userId: true },
    });
    if (!otherManager) {
      throw new AppError(
        "This change would remove the last account with administrative access.",
        "LAST_ADMIN_PROTECTED",
        409,
      );
    }
  }
}

export async function createRole(input: unknown) {
  const { userId } = await requirePermission("roles.manage");
  const data = roleInputSchema.parse(input);
  return withAudit(userId, "role.created", "role", null, { key: data.key }, (tx) =>
    tx.role.create({ data: { ...data, description: data.description || null } }),
  );
}

export async function updateRole(roleId: string, input: unknown) {
  const { userId } = await requirePermission("roles.manage");
  const data = roleUpdateSchema.parse(input);
  return withAudit(
    userId,
    "role.updated",
    "role",
    roleId,
    { changedFields: Object.keys(data) },
    (tx) => tx.role.update({ where: { id: roleId }, data }),
  );
}

export async function deleteRole(roleId: string) {
  const { userId } = await requirePermission("roles.manage");
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: {
      key: true,
      permissions: { select: { permission: { select: { key: true } } } },
    },
  });
  if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);
  if (role.permissions.some(({ permission }) =>
    permission.key === "users.manage" || permission.key === "roles.manage"
  )) {
    throw new AppError(
      "Remove administrative permissions from this role before deleting it.",
      "PROTECTED_ROLE",
      409,
    );
  }
  return withAudit(userId, "role.deleted", "role", roleId, { key: role.key }, (tx) =>
    tx.role.delete({ where: { id: roleId } }),
  );
}

export async function createPermission(input: unknown) {
  const { userId } = await requirePermission("roles.manage");
  const data = permissionInputSchema.parse(input);
  return withAudit(userId, "permission.created", "permission", null, { key: data.key }, (tx) =>
    tx.permission.create({ data: { ...data, description: data.description || null } }),
  );
}

export async function deletePermission(permissionId: string) {
  const { userId } = await requirePermission("roles.manage");
  const permission = await prisma.permission.findUnique({
    where: { id: permissionId },
    select: { key: true },
  });
  if (!permission) throw new AppError("Permission not found.", "NOT_FOUND", 404);
  if (permission.key === "users.manage" || permission.key === "roles.manage") {
    throw new AppError("Core management permissions cannot be deleted.", "PROTECTED_PERMISSION", 409);
  }
  return withAudit(
    userId,
    "permission.deleted",
    "permission",
    permissionId,
    { key: permission.key },
    (tx) => tx.permission.delete({ where: { id: permissionId } }),
  );
}

export async function grantPermissionToRole(roleId: string, permissionId: string) {
  const { userId } = await requirePermission("roles.manage");
  return withAudit(
    userId,
    "role.permission_granted",
    "role",
    roleId,
    { permissionId },
    (tx) => tx.rolePermission.upsert({
      where: { roleId_permissionId: { roleId, permissionId } },
      create: { roleId, permissionId },
      update: {},
    }),
  );
}

export async function revokePermissionFromRole(roleId: string, permissionId: string) {
  const { userId } = await requirePermission("roles.manage");
  const permission = await prisma.permission.findUnique({
    where: { id: permissionId },
    select: { key: true },
  });
  if (!permission) throw new AppError("Permission not found.", "NOT_FOUND", 404);

  if (permission.key === "users.manage" || permission.key === "roles.manage") {
    const otherRole = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId: { not: roleId },
        role: { permissions: { some: { permissionId } } },
      },
      select: { userId: true },
    });
    const otherManager = await prisma.userRole.findFirst({
      where: {
        userId: { not: userId },
        role: { permissions: { some: { permissionId } } },
      },
      select: { userId: true },
    });
    if (!otherRole && !otherManager) {
      throw new AppError(
        "This change would remove the last account with administrative access.",
        "LAST_ADMIN_PROTECTED",
        409,
      );
    }
  }

  return withAudit(
    userId,
    "role.permission_revoked",
    "role",
    roleId,
    { permissionId },
    (tx) => tx.rolePermission.deleteMany({ where: { roleId, permissionId } }),
  );
}

export async function assignRoleToUser(userId: string, roleId: string) {
  const actor = await requirePermission("users.manage");
  return withAudit(
    actor.userId,
    "user.role_assigned",
    "user",
    userId,
    { roleId },
    (tx) => tx.userRole.upsert({
      where: { userId_roleId: { userId, roleId } },
      create: { userId, roleId },
      update: {},
    }),
  );
}

export async function removeRoleFromUser(userId: string, roleId: string) {
  const actor = await requirePermission("users.manage");
  await protectLastManager(userId, roleId);
  return withAudit(
    actor.userId,
    "user.role_removed",
    "user",
    userId,
    { roleId },
    (tx) => tx.userRole.deleteMany({ where: { userId, roleId } }),
  );
}
