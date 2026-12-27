"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { invalidateAccounts } from "@/features/admin/accounts/api/account-queries";
import { accountPath } from "@/features/admin/accounts/account-paths";
import { accountsApi } from "@/features/admin/accounts/api/accounts.api";
import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import { toFormResult } from "@/shared/lib/api-client";

export function useAccountActions() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const done = async (message: string) => {
        await invalidateAccounts(queryClient);
        router.refresh();
        return { ok: true, message };
    };
    const goTo = (path: string) => {
        router.push(path);
        router.refresh();
    };

    return {
        create: (data: FormData) =>
            toFormResult(async () => {
                const account = await accountsApi.create(
                    Object.fromEntries(data),
                );
                await invalidateAccounts(queryClient);
                goTo(`${accountPath(account)}?notice=created`);
            }),
        update: (id: string, data: FormData) =>
            toFormResult(async () => {
                await accountsApi.update(id, Object.fromEntries(data));
                return done("Account saved.");
            }),
        setStatus: (id: string, status: AccountStatus) =>
            toFormResult(async () => {
                await accountsApi.setStatus(id, status);
                return done("Account status updated.");
            }),
        setRole: (id: string, accountRole: AccountRole) =>
            toFormResult(async () => {
                await accountsApi.setRole(id, accountRole);
                await invalidateAccounts(queryClient);
                goTo(`${accountPath({ id, accountRole })}?notice=role`);
            }),
        remove: (id: string) =>
            toFormResult(async () => {
                await accountsApi.remove(id);
                // Deleting also changes the user counts shown for roles.
                await queryClient.invalidateQueries({ queryKey: ["roles"] });
                await invalidateAccounts(queryClient);
                goTo("/admin/users?notice=deleted");
            }),
        createResetLink: (id: string) =>
            toFormResult(async () => {
                const { link } = await accountsApi.createResetLink(id);
                return { ok: true, message: "Reset link created.", link };
            }),
    };
}
