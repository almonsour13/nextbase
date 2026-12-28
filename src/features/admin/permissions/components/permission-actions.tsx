"use client";

import { usePermissionMutations } from "@/features/admin/permissions/hooks/use-permission-mutations";
import { permissionDetailsSchema } from "@/features/admin/permissions/schemas/permission.schema";
import {
    ActionForm,
    type FormViewProps,
} from "@/shared/components/action-form";
import { ConfirmAction } from "@/shared/components/confirm-action";

export function EditPermissionForm({
    permissionId,
    ...props
}: FormViewProps & { permissionId: string }) {
    const { update } = usePermissionMutations();
    return (
        <ActionForm
            {...props}
            schema={permissionDetailsSchema}
            requireChanges
            action={(values) => update(permissionId, values)}
        />
    );
}

export function DeletePermissionButton({
    permissionId,
    name,
}: {
    permissionId: string;
    name: string;
}) {
    const { remove } = usePermissionMutations();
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
