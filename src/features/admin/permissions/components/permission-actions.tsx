"use client";

import { DeleteMenu } from "@/shared/components/delete-menu";
import { usePermissionMutations } from "@/features/admin/permissions/hooks/use-permission-mutations";
import { permissionDetailsSchema } from "@/features/admin/permissions/schemas/permission.schema";
import {
    ActionForm,
    type FormViewProps,
} from "@/shared/components/action-form";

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
        <DeleteMenu
            name={name}
            title={`Delete ${name}?`}
            description="It is removed from every role."
            action={() => remove(permissionId)}
        />
    );
}
