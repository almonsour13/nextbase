"use client";

import { usePermissionActions } from "@/features/admin/permissions/hooks/use-permissions";
import {
    ActionForm,
    type ActionFormProps,
} from "@/shared/components/action-form";
import { ConfirmAction } from "@/shared/components/confirm-action";

type FormProps = Omit<ActionFormProps, "action">;

export function CreatePermissionForm(props: FormProps) {
    const { create } = usePermissionActions();
    return <ActionForm {...props} action={create} />;
}

export function EditPermissionForm({
    permissionId,
    ...props
}: FormProps & { permissionId: string }) {
    const { update } = usePermissionActions();
    return (
        <ActionForm {...props} action={(data) => update(permissionId, data)} />
    );
}

export function DeletePermissionButton({
    permissionId,
    name,
}: {
    permissionId: string;
    name: string;
}) {
    const { remove } = usePermissionActions();
    return (
        <ConfirmAction
            action={() => remove(permissionId)}
            label="Delete"
            destructive
            title={`Delete ${name}?`}
            description="It is removed from every role."
        />
    );
}
