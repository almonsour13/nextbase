"use client";

import { useRouter } from "next/navigation";

import { accountPath } from "@/features/admin/accounts/account-paths";
import { accountsApi } from "@/features/admin/accounts/api/accounts.api";
import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import { toFormResult } from "@/shared/lib/api-client";

export function useAccountActions() {
    const router = useRouter();
    const done = (message: string) => {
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
                goTo(`${accountPath({ id, accountRole })}?notice=role`);
            }),
        remove: (id: string) =>
            toFormResult(async () => {
                await accountsApi.remove(id);
                goTo("/admin/users?notice=deleted");
            }),
        createResetLink: (id: string) =>
            toFormResult(async () => {
                const { link } = await accountsApi.createResetLink(id);
                return { ok: true, message: "Reset link created.", link };
            }),
    };
}
