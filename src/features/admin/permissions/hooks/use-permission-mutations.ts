"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { z } from "zod";

import { invalidatePermissions } from "@/features/admin/permissions/api/permissions-queries";
import {
    permissionsApi,
    type PermissionDetails,
} from "@/features/admin/permissions/api/permissions.api";
import type {
    permissionDetailsSchema,
    permissionInputSchema,
} from "@/features/admin/permissions/schemas/permission.schema";
import { toFormResult } from "@/shared/lib/api-client";

type NewPermission = z.output<typeof permissionInputSchema>;
type PermissionValues = z.output<typeof permissionDetailsSchema>;

const details = (values: PermissionValues): PermissionDetails => ({
    name: values.name,
    category: values.category,
    description: values.description ?? "",
});

export function usePermissionMutations() {
    const router = useRouter();
    const queryClient = useQueryClient();
    // Role and permission lists show counts of each other.
    const onSuccess = async () => {
        await Promise.all([
            invalidatePermissions(queryClient),
            queryClient.invalidateQueries({ queryKey: ["roles"] }),
        ]);
        router.refresh();
    };

    const createPermission = useMutation({
        mutationFn: (values: NewPermission) =>
            permissionsApi.create({ ...details(values), key: values.key }),
        onSuccess,
    });
    const updatePermission = useMutation({
        mutationFn: ({
            id,
            values,
        }: {
            id: string;
            values: PermissionValues;
        }) => permissionsApi.update(id, details(values)),
        onSuccess,
    });
    const removePermission = useMutation({
        mutationFn: (id: string) => permissionsApi.remove(id),
        onSuccess,
    });

    const run = (action: () => Promise<unknown>, message: string) =>
        toFormResult(async () => {
            await action();
            return { ok: true, message };
        });

    return {
        isSaving: createPermission.isPending || updatePermission.isPending,
        create: (values: NewPermission) =>
            run(
                () => createPermission.mutateAsync(values),
                "Permission created.",
            ),
        update: (id: string, values: PermissionValues) =>
            run(
                () => updatePermission.mutateAsync({ id, values }),
                "Permission saved.",
            ),
        remove: (id: string) =>
            run(() => removePermission.mutateAsync(id), "Permission deleted."),
    };
}
