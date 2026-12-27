"use client";

import { useRoleActions } from "@/features/admin/roles/hooks/use-roles";
import {
    ActionForm,
    type ActionFormProps,
} from "@/shared/components/action-form";
import { ConfirmAction } from "@/shared/components/confirm-action";

type FormProps = Omit<ActionFormProps, "action">;

export function CreateRoleForm(props: FormProps) {
    const { create } = useRoleActions();
    return <ActionForm {...props} action={create} />;
}

export function EditRoleForm({
    roleId,
    ...props
}: FormProps & { roleId: string }) {
    const { update } = useRoleActions();
    return <ActionForm {...props} action={(data) => update(roleId, data)} />;
}

export function DeleteRoleButton({
    roleId,
    name,
}: {
    roleId: string;
    name: string;
}) {
    const { remove } = useRoleActions();
    return (
        <ConfirmAction
            action={() => remove(roleId)}
            label="Delete"
            destructive
            title={`Delete ${name}?`}
            description="Everyone assigned to this role loses its permissions."
        />
    );
}

export function AssignRoleForm({
    userId,
    ...props
}: FormProps & { userId: string }) {
    const { assign } = useRoleActions();
    return <ActionForm {...props} action={(data) => assign(userId, data)} />;
}

export function RemoveUserRoleButton({
    userId,
    roleId,
    roleName,
    accountName,
}: {
    userId: string;
    roleId: string;
    roleName: string;
    accountName: string;
}) {
    const { unassign } = useRoleActions();
    return (
        <ConfirmAction
            action={() => unassign(userId, roleId)}
            label={`Remove ${roleName}`}
            title={`Remove ${roleName}?`}
            description={`${accountName} will lose the permissions this role grants.`}
        />
    );
}
