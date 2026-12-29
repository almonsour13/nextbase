import { hasPermission } from "@/server/infrastructure/authorization/permissions";
import "server-only";

import {
    permissionDetailsSchema,
    permissionInputSchema,
} from "@/features/admin/permissions/schemas/permission.schema";
import * as repository from "@/features/admin/permissions/server/permission.repository";
import { withAudit } from "@/server/infrastructure/audit/with-audit";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { NotFoundError } from "@/server/infrastructure/http/errors";

export async function listPermissions() {
    await requireAdmin("permissions.view");
    return repository.findPermissionsWithRoleCount();
}

/** Also feeds the role forms, so role managers may read it. */
export async function listAllPermissions() {
    const actor = await requireAdmin();
    if (!(await hasPermission(actor.id, "roles.manage")))
        await requireAdmin("permissions.view");
    return repository.findAllPermissions();
}

export async function getPermission(id: string) {
    await requireAdmin("permissions.view");
    return repository.findPermission(id);
}

export async function getPermissionForEdit(id: string) {
    await requireAdmin("permissions.view");
    const [permission, categories] = await Promise.all([
        repository.findPermission(id),
        repository.findCategories(),
    ]);
    return { permission, categories };
}

/** Reuses the spelling of an existing category, so "dashboard" joins "Dashboard". */
async function canonicalCategory(category: string) {
    const existing = await repository.findCategoryIgnoringCase(category);
    return existing?.category ?? category;
}

export async function createPermission(input: unknown) {
    const { id: actorId } = await requireAdmin("permissions.manage");
    const data = permissionInputSchema.parse(input);
    data.category = await canonicalCategory(data.category);
    return withAudit(
        {
            actorId,
            action: "permission.created",
            resourceType: "permission",
            resourceId: null,
            metadata: { key: data.key },
        },
        (tx) =>
            repository.insertPermission(tx, {
                ...data,
                description: data.description || null,
            }),
    );
}

export async function updatePermission(permissionId: string, input: unknown) {
    const { id: actorId } = await requireAdmin("permissions.manage");
    const data = permissionDetailsSchema.parse(input);
    data.category = await canonicalCategory(data.category);
    return withAudit(
        {
            actorId,
            action: "permission.updated",
            resourceType: "permission",
            resourceId: permissionId,
            metadata: { category: data.category },
        },
        (tx) =>
            repository.savePermission(tx, permissionId, {
                ...data,
                description: data.description || null,
            }),
    );
}

export async function deletePermission(permissionId: string) {
    const { id: actorId } = await requireAdmin("permissions.manage");
    const permission = await repository.findPermission(permissionId);
    if (!permission) throw new NotFoundError("Permission not found.");
    return withAudit(
        {
            actorId,
            action: "permission.deleted",
            resourceType: "permission",
            resourceId: permissionId,
            metadata: { key: permission.key },
        },
        (tx) => repository.removePermission(tx, permissionId),
    );
}
