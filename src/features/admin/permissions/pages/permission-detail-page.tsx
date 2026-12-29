import { notFound } from "next/navigation";

import { Field } from "@/shared/components/action-form";
import { PageHeader } from "@/shared/components/page-header";
import { EditPermissionForm } from "@/features/admin/permissions/components/permission-actions";
import { getPermissionForEdit } from "@/features/admin/permissions/server/permission.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Edit permission" };

export async function PermissionDetailPage({
    params,
}: PageProps<"/admin/permissions/[permissionId]">) {
    await requireAdminPage("permissions.manage");
    const { permissionId } = await params;
    const { permission, categories } = await getPermissionForEdit(permissionId);
    if (!permission) notFound();

    return (
        <div className="max-w-[960px] space-y-6">
            <PageHeader
                back={{ href: "/admin/permissions", label: "Back to permissions" }}
                title={permission.name} description={permission.key} />
            <EditPermissionForm
                permissionId={permission.id}
                submitLabel="Save changes"
            >
                <Field
                    label="Name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    defaultValue={permission.name}
                />
                <Field
                    label="Category"
                    name="category"
                    required
                    minLength={2}
                    maxLength={60}
                    list="permission-categories"
                    defaultValue={permission.category}
                />
                <datalist id="permission-categories">
                    {categories.map(({ category }) => (
                        <option key={category} value={category} />
                    ))}
                </datalist>
                <Field
                    label="Description"
                    name="description"
                    maxLength={240}
                    defaultValue={permission.description ?? ""}
                />
            </EditPermissionForm>
            <p className="text-sm text-muted-foreground">
                The key cannot change, because application code checks it.
            </p>
        </div>
    );
}
