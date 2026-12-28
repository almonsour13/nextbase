import "server-only";

import {
    roleInputSchema,
    roleUpdateSchema,
} from "@/features/admin/roles/schemas/role.schema";
import * as repository from "@/features/admin/roles/server/role.repository";
import { withAudit } from "@/server/infrastructure/audit/with-audit";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { NotFoundError } from "@/server/infrastructure/http/errors";

export async function listRoles() {
    await requireAdmin();
    return repository.findRolesWithCounts();
}

export async function listRoleOptions() {
    await requireAdmin();
    return repository.findRoleOptions();
}

export async function getRole(id: string) {
    await requireAdmin();
    return repository.findRoleWithPermissions(id);
}

export async function getRoleDetail(id: string) {
    await requireAdmin();
    return repository.findRoleDetail(id);
}

export async function createRole(input: unknown) {
    const { id: actorId } = await requireAdmin();
    const { permissionIds = [], ...data } = roleInputSchema.parse(input);
    return withAudit(
        {
            actorId,
            action: "role.created",
            resourceType: "role",
            resourceId: null,
            metadata: { key: data.key },
        },
        (tx) =>
            repository.insertRole(tx, {
                ...data,
                description: data.description || null,
                // Nested, so the role and its permissions are saved together.
                permissions: {
                    create: [...new Set(permissionIds)].map((id) => ({
                        permission: { connect: { id } },
                    })),
                },
            }),
    );
}

/** Saves a role's details and replaces its permissions in one transaction. */
export async function updateRole(roleId: string, input: unknown) {
    const { id: actorId } = await requireAdmin();
    const { permissionIds, name, description } = roleUpdateSchema.parse(input);
    return withAudit(
        {
            actorId,
            action: "role.updated",
            resourceType: "role",
            resourceId: roleId,
            metadata: { permissionIds },
        },
        (tx) =>
            repository.saveRole(
                tx,
                roleId,
                { name, description: description || null },
                permissionIds,
            ),
    );
}

export async function deleteRole(roleId: string) {
    const { id: actorId } = await requireAdmin();
    const role = await repository.findRoleKey(roleId);
    if (!role) throw new NotFoundError("Role not found.");
    return withAudit(
        {
            actorId,
            action: "role.deleted",
            resourceType: "role",
            resourceId: roleId,
            metadata: { key: role.key },
        },
        (tx) => repository.removeRole(tx, roleId),
    );
}

export async function assignRoleToUser(userId: string, roleId: string) {
    const { id: actorId } = await requireAdmin();
    return withAudit(
        {
            actorId,
            action: "user.role_assigned",
            resourceType: "user",
            resourceId: userId,
            metadata: { roleId },
        },
        (tx) => repository.addUserRole(tx, userId, roleId),
    );
}

export async function removeRoleFromUser(userId: string, roleId: string) {
    const { id: actorId } = await requireAdmin();
    return withAudit(
        {
            actorId,
            action: "user.role_removed",
            resourceType: "user",
            resourceId: userId,
            metadata: { roleId },
        },
        (tx) => repository.removeUserRole(tx, userId, roleId),
    );
}
