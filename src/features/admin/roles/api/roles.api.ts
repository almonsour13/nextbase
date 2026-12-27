import type { RoleListItem } from "@/features/admin/roles/types/role.types";
import { apiGet, apiRequest } from "@/shared/lib/api-client";

const base = "/api/v1/admin/roles";
const userRoles = (userId: string) =>
    `/api/v1/admin/accounts/${encodeURIComponent(userId)}/roles`;

export const rolesApi = {
    list: async (signal?: AbortSignal) =>
        (await apiGet<RoleListItem[]>(base, signal)).data,
    create: (input: { name: string; key: string; description: string }) =>
        apiRequest<unknown>("POST", base, input),
    update: (
        id: string,
        input: {
            name: string;
            description: string;
            permissionIds: FormDataEntryValue[];
        },
    ) => apiRequest("PUT", `${base}/${id}`, input),
    remove: (id: string) => apiRequest("DELETE", `${base}/${id}`),
    assign: (userId: string, roleId: string) =>
        apiRequest("POST", userRoles(userId), { roleId }),
    unassign: (userId: string, roleId: string) =>
        apiRequest("DELETE", userRoles(userId), { roleId }),
};
