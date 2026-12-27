"use client";

import { useAccountActions } from "@/features/admin/accounts/hooks/use-accounts";
import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import {
    ActionForm,
    type ActionFormProps,
} from "@/shared/components/action-form";
import {
    ConfirmAction,
    type ConfirmActionProps,
} from "@/shared/components/confirm-action";

type FormProps = Omit<ActionFormProps, "action">;
type ButtonProps = Omit<ConfirmActionProps, "action" | "fields"> & {
    accountId: string;
};

export function CreateAccountForm(props: FormProps) {
    const { create } = useAccountActions();
    return <ActionForm {...props} action={create} />;
}

export function EditAccountForm({
    accountId,
    ...props
}: FormProps & { accountId: string }) {
    const { update } = useAccountActions();
    return <ActionForm {...props} action={(data) => update(accountId, data)} />;
}

export function ResetLinkForm({
    accountId,
    ...props
}: FormProps & { accountId: string }) {
    const { createResetLink } = useAccountActions();
    return <ActionForm {...props} action={() => createResetLink(accountId)} />;
}

export function AccountStatusButton({
    accountId,
    status,
    ...props
}: ButtonProps & { status: AccountStatus }) {
    const { setStatus } = useAccountActions();
    return (
        <ConfirmAction {...props} action={() => setStatus(accountId, status)} />
    );
}

export function AccountRoleButton({
    accountId,
    accountRole,
    ...props
}: ButtonProps & { accountRole: AccountRole }) {
    const { setRole } = useAccountActions();
    return (
        <ConfirmAction
            {...props}
            action={() => setRole(accountId, accountRole)}
        />
    );
}

export function DeleteAccountButton({ accountId, ...props }: ButtonProps) {
    const { remove } = useAccountActions();
    return <ConfirmAction {...props} action={() => remove(accountId)} />;
}
