"use client";

import { useRouter } from "next/navigation";

import {
    permissionsApi,
    type PermissionDetails,
} from "@/features/admin/permissions/api/permissions.api";
import { toFormResult } from "@/shared/lib/api-client";
import { formString } from "@/shared/lib/form-data";

const details = (data: FormData): PermissionDetails => ({
    name: formString(data, "name"),
    category: formString(data, "category"),
    description: formString(data, "description"),
});

export function usePermissionActions() {
    const router = useRouter();
    const done = (message: string) => {
        router.refresh();
        return { ok: true, message };
    };

    return {
        create: (data: FormData) =>
            toFormResult(async () => {
                await permissionsApi.create({
                    ...details(data),
                    key: formString(data, "key"),
                });
                return done("Permission created.");
            }),
        update: (id: string, data: FormData) =>
            toFormResult(async () => {
                await permissionsApi.update(id, details(data));
                return done("Permission saved.");
            }),
        remove: (id: string) =>
            toFormResult(async () => {
                await permissionsApi.remove(id);
                return done("Permission deleted.");
            }),
    };
}
