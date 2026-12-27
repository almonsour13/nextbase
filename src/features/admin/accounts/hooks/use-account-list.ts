"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
    accountKeys,
    type AccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import { accountsApi } from "@/features/admin/accounts/api/accounts.api";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";

export function useAccountList(role: AccountRole, filters: AccountFilters) {
    return useQuery({
        queryKey: accountKeys.list(role, filters),
        queryFn: ({ signal }) => accountsApi.list(role, filters, signal),
        placeholderData: keepPreviousData,
    });
}
