"use client";

import { DeleteMenu } from "@/shared/components/delete-menu";
import { useRoleMutations } from "@/features/admin/roles/hooks/use-role-mutation";
import {
    assignRoleSchema,
    roleUpdateSchema,
} from "@/features/admin/roles/schemas/role.schema";
import {
    ActionForm,
    type FormViewProps,
} from "@/shared/components/action-form";
import { ConfirmAction } from "@/shared/components/confirm-action";

export function EditRoleForm({
    roleId,
    permissionIds,
    ...props
}: FormViewProps & { roleId: string; permissionIds: string[] }) {
    const { update } = useRoleMutations();
    return (
        <ActionForm
            {...props}
            schema={roleUpdateSchema}
            requireChanges
            defaultValues={{ permissionIds }}
            action={(values) => update(roleId, values)}
        />
    );
}

export function DeleteRoleButton({
    roleId,
    name,
}: {
    roleId: string;
    name: string;
}) {
    const { remove } = useRoleMutations();
    return (
        <DeleteMenu
            name={name}
            title={`Delete ${name}?`}
            description="Everyone assigned to this role loses its permissions."
            action={() => remove(roleId)}
        />
    );
}

export function AssignRoleForm({
    userId,
    ...props
}: FormViewProps & { userId: string }) {
    const { assign } = useRoleMutations();
    return (
        <ActionForm
            {...props}
            schema={assignRoleSchema}
            action={(values) => assign(userId, values)}
        />
    );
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
    const { unassign } = useRoleMutations();
    return (
        <ConfirmAction
            action={() => unassign(userId, roleId)}
            label={`Remove ${roleName}`}
            title={`Remove ${roleName}?`}
            description={`${accountName} will lose the permissions this role grants.`}
        />
    );
}
