import type { QueryClient } from "@tanstack/react-query";

import {
    accountListSchema,
    type AccountRole,
    type AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";

export type AccountFilters = {
    q: string;
    status?: AccountStatus;
    page: number;
    sort?: "name" | "createdAt" | "lastLoginAt";
    dir?: "asc" | "desc";
    size?: 10 | 50;
};

/** Safe on server and client. Invalid URL values fall back to defaults. */
export const parseAccountFilters = (
    raw: Record<string, unknown>,
): AccountFilters => accountListSchema.parse(raw);

export function accountSearch({
    q,
    status,
    page,
    sort,
    dir,
    size,
}: AccountFilters) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (sort) params.set("sort", sort);
    if (dir) params.set("dir", dir);
    if (size) params.set("size", String(size));
    if (page > 1) params.set("page", String(page));
    const search = params.toString();
    return search ? `?${search}` : "";
}

export const accountKeys = {
    all: ["accounts"] as const,
    list: (role: AccountRole, filters: AccountFilters) =>
        ["accounts", "list", { role, ...filters }] as const,
};

export const invalidateAccounts = (client: QueryClient) =>
    client.invalidateQueries({ queryKey: accountKeys.all });
