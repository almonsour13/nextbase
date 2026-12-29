"use client";

import { useAccountMutations } from "@/features/admin/accounts/hooks/use-account-mutations";
import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import { z } from "zod";

import {
    createAccountSchema,
    updateAccountSchema,
} from "@/features/admin/accounts/schemas/account.schema";
import {
    ActionForm,
    type FormViewProps,
} from "@/shared/components/action-form";
import {
    ConfirmAction,
    type ConfirmActionProps,
} from "@/shared/components/confirm-action";

type ButtonProps = Omit<ConfirmActionProps, "action" | "fields"> & {
    accountId: string;
};

export function CreateAccountForm(props: FormViewProps) {
    const { create } = useAccountMutations();
    return (
        <ActionForm
            {...props}
            schema={createAccountSchema}
            action={create}
            warnUnsaved
        />
    );
}

export function EditAccountForm({
    accountId,
    ...props
}: FormViewProps & { accountId: string }) {
    const { update } = useAccountMutations();
    return (
        <ActionForm
            {...props}
            schema={updateAccountSchema}
            requireChanges
            action={(values) => update(accountId, values)}
        />
    );
}

export function ResetLinkForm({
    accountId,
    ...props
}: FormViewProps & { accountId: string }) {
    const { createResetLink } = useAccountMutations();
    return (
        <ActionForm
            {...props}
            schema={z.object({})}
            action={() => createResetLink(accountId)}
        />
    );
}

export function AccountStatusButton({
    accountId,
    status,
    ...props
}: ButtonProps & { status: AccountStatus }) {
    const { setStatus } = useAccountMutations();
    return (
        <ConfirmAction {...props} action={() => setStatus(accountId, status)} />
    );
}

export function AccountRoleButton({
    accountId,
    accountRole,
    ...props
}: ButtonProps & { accountRole: AccountRole }) {
    const { setRole } = useAccountMutations();
    return (
        <ConfirmAction
            {...props}
            action={() => setRole(accountId, accountRole)}
        />
    );
}

export function DeleteAccountButton({ accountId, ...props }: ButtonProps) {
    const { remove } = useAccountMutations();
    return <ConfirmAction {...props} action={() => remove(accountId)} />;
}
