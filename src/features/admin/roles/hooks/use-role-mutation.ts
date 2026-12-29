"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { invalidateRoles } from "@/features/admin/roles/api/roles-queries";
import { rolesApi } from "@/features/admin/roles/api/roles.api";
import type {
    RoleFormValues,
    RoleUpdate,
} from "@/features/admin/roles/schemas/role.schema";
import { toFormResult } from "@/shared/lib/api-client";

export function useRoleMutations() {
    const router = useRouter();
    const queryClient = useQueryClient();
    // Role and permission lists show counts of each other.
    const invalidate = () =>
        Promise.all([
            invalidateRoles(queryClient),
            queryClient.invalidateQueries({ queryKey: ["accounts"] }),
            queryClient.invalidateQueries({ queryKey: ["permissions"] }),
        ]);
    const refresh = async () => {
        await invalidate();
        router.refresh();
    };

    const createRole = useMutation({
        mutationFn: ({ description = "", ...values }: RoleFormValues) =>
            rolesApi.create({
                ...values,
                description,
                permissionIds: values.permissionIds ?? [],
            }),
        onSuccess: refresh,
    });
    const updateRole = useMutation({
        mutationFn: ({ id, values }: { id: string; values: RoleUpdate }) =>
            rolesApi.update(id, {
                name: values.name,
                description: values.description ?? "",
                permissionIds: values.permissionIds,
            }),
        onSuccess: refresh,
    });
    // No refresh here: on the detail page it would render the deleted role.
    const removeRole = useMutation({
        mutationFn: (id: string) => rolesApi.remove(id),
        onSuccess: invalidate,
    });
    const assignRole = useMutation({
        mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
            rolesApi.assign(userId, roleId),
        onSuccess: refresh,
    });
    const unassignRole = useMutation({
        mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
            rolesApi.unassign(userId, roleId),
        onSuccess: refresh,
    });

    const run = (action: () => Promise<unknown>, message: string) =>
        toFormResult(async () => {
            await action();
            return { ok: true, message };
        });

    return {
        isSaving: createRole.isPending || updateRole.isPending,
        create: (values: RoleFormValues) =>
            run(() => createRole.mutateAsync(values), "Role created."),
        update: (id: string, values: RoleUpdate) =>
            run(() => updateRole.mutateAsync({ id, values }), "Role saved."),
        remove: (id: string) =>
            toFormResult(async () => {
                await removeRole.mutateAsync(id);
                router.push("/admin/roles?notice=deleted");
                router.refresh();
            }),
        assign: (userId: string, { roleId }: { roleId: string }) =>
            run(
                () => assignRole.mutateAsync({ userId, roleId }),
                "Role assigned.",
            ),
        unassign: (userId: string, roleId: string) =>
            run(
                () => unassignRole.mutateAsync({ userId, roleId }),
                "Role removed.",
            ),
    };
}
