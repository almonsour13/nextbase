import { apiRequest } from "@/shared/lib/api-client";

const base = "/api/v1/admin/permissions";

export type PermissionDetails = {
    name: string;
    category: string;
    description: string;
};

export const permissionsApi = {
    create: (input: PermissionDetails & { key: string }) =>
        apiRequest<unknown>("POST", base, input),
    update: (id: string, input: PermissionDetails) =>
        apiRequest<unknown>("PUT", `${base}/${id}`, input),
    remove: (id: string) => apiRequest("DELETE", `${base}/${id}`),
};
