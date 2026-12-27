import type { QueryClient } from "@tanstack/react-query";

export const permissionKeys = {
    all: ["permissions"] as const,
    list: () => ["permissions", "list"] as const,
};

export const invalidatePermissions = (client: QueryClient) =>
    client.invalidateQueries({ queryKey: permissionKeys.all });
