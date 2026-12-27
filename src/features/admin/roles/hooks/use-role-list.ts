"use client";

import { useQuery } from "@tanstack/react-query";

import { roleKeys } from "@/features/admin/roles/api/roles-queries";
import { rolesApi } from "@/features/admin/roles/api/roles.api";

export function useRoleList() {
    return useQuery({
        queryKey: roleKeys.list(),
        queryFn: ({ signal }) => rolesApi.list(signal),
    });
}
