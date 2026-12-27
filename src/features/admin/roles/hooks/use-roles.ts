"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { rolesApi } from "@/features/admin/roles/api/roles.api";
import { invalidateRoles } from "@/features/admin/roles/api/roles-queries";
import { toFormResult } from "@/shared/lib/api-client";
import { formString } from "@/shared/lib/form-data";

export function useRoleActions() {
    const router = useRouter();
    const queryClient = useQueryClient();
    // Role and permission lists show counts of each other.
    const invalidate = () =>
        Promise.all([
            invalidateRoles(queryClient),
            queryClient.invalidateQueries({ queryKey: ["permissions"] }),
        ]);
    const done = async (message: string) => {
        await invalidate();
        router.refresh();
        return { ok: true, message };
    };

    return {
        create: (data: FormData) =>
            toFormResult(async () => {
                await rolesApi.create({
                    name: formString(data, "name"),
                    key: formString(data, "key"),
                    description: formString(data, "description"),
                });
                return done("Role created.");
            }),
        update: (id: string, data: FormData) =>
            toFormResult(async () => {
                await rolesApi.update(id, {
                    name: formString(data, "name"),
                    description: formString(data, "description"),
                    permissionIds: data.getAll("permissionIds"),
                });
                return done("Role saved.");
            }),
        remove: (id: string) =>
            toFormResult(async () => {
                await rolesApi.remove(id);
                await invalidate();
                router.push("/admin/roles?notice=deleted");
                router.refresh();
            }),
        assign: (userId: string, data: FormData) =>
            toFormResult(async () => {
                await rolesApi.assign(userId, formString(data, "roleId"));
                return done("Role assigned.");
            }),
        unassign: (userId: string, roleId: string) =>
            toFormResult(async () => {
                await rolesApi.unassign(userId, roleId);
                return done("Role removed.");
            }),
    };
}
