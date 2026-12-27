"use client";

import { useQuery } from "@tanstack/react-query";

import { permissionKeys } from "@/features/admin/permissions/api/permissions-queries";
import { permissionsApi } from "@/features/admin/permissions/api/permissions.api";

export function usePermissionList() {
    return useQuery({
        queryKey: permissionKeys.list(),
        queryFn: ({ signal }) => permissionsApi.list(signal),
    });
}
