import type { QueryClient } from "@tanstack/react-query";

export const roleKeys = {
    all: ["roles"] as const,
    list: () => ["roles", "list"] as const,
};

export const invalidateRoles = (client: QueryClient) =>
    client.invalidateQueries({ queryKey: roleKeys.all });
