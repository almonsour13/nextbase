import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";
import { prisma } from "@/server/infrastructure/prisma/client";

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
const categorySchema = z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, " "))
    .pipe(z.string().min(2, "Enter a category.").max(60));
const permissionDetailsSchema = z.object({
    name: z.string().trim().min(2).max(80),
    category: categorySchema,
    description: z.string().trim().max(240).optional(),
});
// Keys are not editable: application code checks permissions by key.
const permissionInputSchema = permissionDetailsSchema.extend({
    key: keySchema,
});
const roleUpdateSchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(240).optional(),
    permissionIds: z.array(z.string().cuid()).max(500),
});

/** Reuses the spelling of an existing category, so "dashboard" joins "Dashboard". */
async function canonicalCategory(category: string) {
    const existing = await prisma.permission.findFirst({
        where: { category: { equals: category, mode: "insensitive" } },
        select: { category: true },
    });
    return existing?.category ?? category;
}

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

export async function createRole(input: unknown) {
    const { id: userId } = await requireAdmin();
    const data = roleInputSchema.parse(input);
    return withAudit(
        userId,
        "role.created",
        "role",
        null,
        { key: data.key },
        (tx) =>
            tx.role.create({
                data: { ...data, description: data.description || null },
            }),
    );
}

/** Saves a role's details and replaces its permissions in one transaction. */
export async function updateRole(roleId: string, input: unknown) {
    const { id: userId } = await requireAdmin();
    const { permissionIds, name, description } = roleUpdateSchema.parse(input);
    return withAudit(
        userId,
        "role.updated",
        "role",
        roleId,
        { permissionIds },
        async (tx) => {
            await tx.role.update({
                where: { id: roleId },
                data: { name, description: description || null },
            });
            await tx.rolePermission.deleteMany({
                where: { roleId, permissionId: { notIn: permissionIds } },
            });
            await tx.rolePermission.createMany({
                data: permissionIds.map((permissionId) => ({
                    roleId,
                    permissionId,
                })),
                skipDuplicates: true,
            });
        },
    );
}

export async function deleteRole(roleId: string) {
    const { id: userId } = await requireAdmin();
    const role = await prisma.role.findUnique({
        where: { id: roleId },
        select: { key: true },
    });
    if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);
    return withAudit(
        userId,
        "role.deleted",
        "role",
        roleId,
        { key: role.key },
        (tx) => tx.role.delete({ where: { id: roleId } }),
    );
}

export async function createPermission(input: unknown) {
    const { id: userId } = await requireAdmin();
    const data = permissionInputSchema.parse(input);
    data.category = await canonicalCategory(data.category);
    return withAudit(
        userId,
        "permission.created",
        "permission",
        null,
        { key: data.key },
        (tx) =>
            tx.permission.create({
                data: { ...data, description: data.description || null },
            }),
    );
}

export async function updatePermission(permissionId: string, input: unknown) {
    const { id: userId } = await requireAdmin();
    const data = permissionDetailsSchema.parse(input);
    data.category = await canonicalCategory(data.category);
    return withAudit(
        userId,
        "permission.updated",
        "permission",
        permissionId,
        { category: data.category },
        (tx) =>
            tx.permission.update({
                where: { id: permissionId },
                data: { ...data, description: data.description || null },
            }),
    );
}

export async function deletePermission(permissionId: string) {
    const { id: userId } = await requireAdmin();
    const permission = await prisma.permission.findUnique({
        where: { id: permissionId },
        select: { key: true },
    });
    if (!permission)
        throw new AppError("Permission not found.", "NOT_FOUND", 404);
    return withAudit(
        userId,
        "permission.deleted",
        "permission",
        permissionId,
        { key: permission.key },
        (tx) => tx.permission.delete({ where: { id: permissionId } }),
    );
}

export async function assignRoleToUser(userId: string, roleId: string) {
    const actor = await requireAdmin();
    return withAudit(
        actor.id,
        "user.role_assigned",
        "user",
        userId,
        { roleId },
        (tx) =>
            tx.userRole.upsert({
                where: { userId_roleId: { userId, roleId } },
                create: { userId, roleId },
                update: {},
            }),
    );
}

export async function removeRoleFromUser(userId: string, roleId: string) {
    const actor = await requireAdmin();
    return withAudit(
        actor.id,
        "user.role_removed",
        "user",
        userId,
        { roleId },
        (tx) => tx.userRole.deleteMany({ where: { userId, roleId } }),
    );
}
