"use client";

import { useQuery } from "@tanstack/react-query";

import { roleKeys } from "@/features/admin/roles/api/roles-queries";
import { rolesApi } from "@/features/admin/roles/api/roles.api";

export function useRole(roleId: string | undefined, enabled: boolean) {
    return useQuery({
        queryKey: roleKeys.detail(roleId ?? "new"),
        queryFn: ({ signal }) => rolesApi.get(roleId!, signal),
        enabled: enabled && roleId !== undefined,
        // Each open loads fresh values for the form.
        gcTime: 0,
    });
}
