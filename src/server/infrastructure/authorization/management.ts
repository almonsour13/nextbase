import "server-only";

import { z } from "zod";

import { prisma } from "@/server/infrastructure/prisma/client";
import { requirePermission } from "@/server/infrastructure/authorization/permissions";

const keySchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/);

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

/** Create a role. Requires the roles.manage permission. */
export async function createRole(input: unknown) {
  await requirePermission("roles.manage");
  const data = roleInputSchema.parse(input);

  return prisma.role.create({
    data: {
      name: data.name,
      key: data.key,
      description: data.description || null,
    },
  });
}

/** Create an application-defined permission. Requires roles.manage. */
export async function createPermission(input: unknown) {
  await requirePermission("roles.manage");
  const data = permissionInputSchema.parse(input);

  return prisma.permission.create({
    data: {
      name: data.name,
      key: data.key,
      description: data.description || null,
    },
  });
}

/** Grant a permission to a role. Requires roles.manage. */
export async function grantPermissionToRole(
  roleId: string,
  permissionId: string,
) {
  await requirePermission("roles.manage");

  return prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId, permissionId } },
    create: { roleId, permissionId },
    update: {},
  });
}

/** Revoke a permission from a role. Requires roles.manage. */
export async function revokePermissionFromRole(
  roleId: string,
  permissionId: string,
) {
  await requirePermission("roles.manage");

  return prisma.rolePermission.deleteMany({
    where: { roleId, permissionId },
  });
}

/** Assign a role to a user. Requires users.manage. */
export async function assignRoleToUser(userId: string, roleId: string) {
  await requirePermission("users.manage");

  return prisma.userRole.upsert({
    where: { userId_roleId: { userId, roleId } },
    create: { userId, roleId },
    update: {},
  });
}

/** Remove a role assignment. Requires users.manage. */
export async function removeRoleFromUser(userId: string, roleId: string) {
  await requirePermission("users.manage");

  return prisma.userRole.deleteMany({
    where: { userId, roleId },
  });
}
