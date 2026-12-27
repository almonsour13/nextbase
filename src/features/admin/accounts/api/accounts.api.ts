import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import {
    accountSearch,
    type AccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import type { AccountListData } from "@/features/admin/accounts/types/account.types";
import { apiGet, apiRequest } from "@/shared/lib/api-client";

const base = "/api/v1/admin/accounts";
const account = (id: string) => `${base}/${encodeURIComponent(id)}`;

export const accountsApi = {
    list: async (
        role: AccountRole,
        filters: AccountFilters,
        signal?: AbortSignal,
    ): Promise<AccountListData> => {
        const search = new URLSearchParams(accountSearch(filters));
        search.set("accountRole", role);
        const { data, meta } = await apiGet<AccountListData["accounts"]>(
            `${base}?${search}`,
            signal,
        );
        return {
            accounts: data,
            total: meta?.total ?? data.length,
            page: meta?.page ?? filters.page,
            totalPages: meta?.totalPages ?? 1,
        };
    },
    create: (input: Record<string, unknown>) =>
        apiRequest<{ id: string; accountRole: AccountRole }>(
            "POST",
            base,
            input,
        ),
    update: (id: string, input: Record<string, unknown>) =>
        apiRequest("PATCH", account(id), input),
    setStatus: (id: string, status: AccountStatus) =>
        apiRequest("PATCH", account(id), { status }),
    setRole: (id: string, accountRole: AccountRole) =>
        apiRequest("PATCH", account(id), { accountRole }),
    remove: (id: string) => apiRequest("DELETE", account(id)),
    createResetLink: (id: string) =>
        apiRequest<{ link: string }>("POST", `${account(id)}/reset-link`),
};
