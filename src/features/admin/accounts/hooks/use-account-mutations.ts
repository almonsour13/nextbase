"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { z } from "zod";

import { accountPath } from "@/features/admin/accounts/account-paths";
import { invalidateAccounts } from "@/features/admin/accounts/api/account-queries";
import { accountsApi } from "@/features/admin/accounts/api/accounts.api";
import type {
    AccountRole,
    AccountStatus,
    createAccountSchema,
    updateAccountSchema,
} from "@/features/admin/accounts/schemas/account.schema";
import { toFormResult } from "@/shared/lib/api-client";

type NewAccount = z.output<typeof createAccountSchema>;
type AccountDetails = z.output<typeof updateAccountSchema>;

export function useAccountMutations() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const invalidate = () => invalidateAccounts(queryClient);
    const refresh = async () => {
        await invalidate();
        router.refresh();
    };
    const goTo = (path: string) => {
        router.push(path);
        router.refresh();
    };

    const createAccount = useMutation({
        mutationFn: (values: NewAccount) => accountsApi.create(values),
        onSuccess: invalidate,
        // The variables hold a password: do not keep them in the cache.
        gcTime: 0,
    });
    const updateAccount = useMutation({
        mutationFn: ({ id, values }: { id: string; values: AccountDetails }) =>
            accountsApi.update(id, values),
        onSuccess: refresh,
    });
    const changeStatus = useMutation({
        mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
            accountsApi.setStatus(id, status),
        onSuccess: refresh,
    });
    const changeRole = useMutation({
        mutationFn: ({ id, role }: { id: string; role: AccountRole }) =>
            accountsApi.setRole(id, role),
        onSuccess: invalidate,
    });
    const removeAccount = useMutation({
        mutationFn: (id: string) => accountsApi.remove(id),
        // Deleting also changes the user counts shown for roles.
        onSuccess: () =>
            Promise.all([
                invalidate(),
                queryClient.invalidateQueries({ queryKey: ["roles"] }),
            ]),
    });
    const resetLink = useMutation({
        mutationFn: (id: string) => accountsApi.createResetLink(id),
        // The link is a credential: do not keep it in the cache.
        gcTime: 0,
    });

    const run = (action: () => Promise<unknown>, message: string) =>
        toFormResult(async () => {
            await action();
            return { ok: true, message };
        });

    return {
        create: (values: NewAccount) =>
            toFormResult(async () => {
                const account = await createAccount.mutateAsync(values);
                goTo(`${accountPath(account)}?notice=created`);
            }),
        update: (id: string, values: AccountDetails) =>
            run(
                () => updateAccount.mutateAsync({ id, values }),
                "Account saved.",
            ),
        setStatus: (id: string, status: AccountStatus) =>
            run(
                () => changeStatus.mutateAsync({ id, status }),
                "Account status updated.",
            ),
        setRole: (id: string, accountRole: AccountRole) =>
            toFormResult(async () => {
                await changeRole.mutateAsync({ id, role: accountRole });
                goTo(`${accountPath({ id, accountRole })}?notice=role`);
            }),
        remove: (id: string) =>
            toFormResult(async () => {
                await removeAccount.mutateAsync(id);
                goTo("/admin/users?notice=deleted");
            }),
        createResetLink: (id: string) =>
            toFormResult(async () => {
                const { link } = await resetLink.mutateAsync(id);
                return { ok: true, message: "Reset link created.", link };
            }),
    };
}
