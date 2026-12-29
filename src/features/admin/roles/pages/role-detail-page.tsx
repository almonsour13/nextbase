import { Card } from "@/shared/components/ui/card";
import { holdsRole } from "@/server/infrastructure/authorization/permissions";
import { can } from "@/shared/lib/permissions";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Field } from "@/shared/components/action-form";
import { PermissionCheckboxes } from "@/features/admin/roles/components/permission-checkboxes";
import { PageHeader } from "@/shared/components/page-header";
import {
    groupByCategory,
    listAllPermissions,
} from "@/features/admin/permissions";
import { EditRoleForm } from "@/features/admin/roles/components/role-actions";
import { getRole } from "@/features/admin/roles/server/role.service";
import {
    getCurrentAccess,
    requireAdminPage,
} from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Edit role" };

export async function RoleDetailPage({
    params,
}: PageProps<"/admin/roles/[roleId]">) {
    const actor = await requireAdminPage("roles.view");
    const { roleId } = await params;
    const role = await getRole(roleId);
    if (!role) notFound();

    if (role.key === "super_admin")
        return (
            <PageHeader
                back={{ href: "/admin/roles", label: "Back to roles" }}
                title={role.name}
                description="Has every permission, including new ones. This role cannot be edited or deleted."
            />
        );

    const manage =
        can(await getCurrentAccess(), "roles.manage") &&
        (await holdsRole(actor.id, role.id));
    if (!manage)
        return (
            <PageHeader
                back={{ href: "/admin/roles", label: "Back to roles" }}
                title={role.name}
                description="You can view this role but not change it."
            />
        );

    const permissions = await listAllPermissions();
    const granted = new Set(
        role.permissions.map(({ permissionId }) => permissionId),
    );

    return (
        <div className="mx-auto w-full max-w-[960px] space-y-6">
            <PageHeader
                back={{ href: "/admin/roles", label: "Back to roles" }}
                title={role.name}
                description={role.key}
            />
            <Card>
                <EditRoleForm
                    roleId={role.id}
                    permissionIds={[...granted].sort()}
                    submitLabel="Save role"
                >
                    <Field
                        label="Name"
                        name="name"
                        required
                        minLength={2}
                        maxLength={80}
                        defaultValue={role.name}
                    />
                    <Field
                        label="Description"
                        name="description"
                        maxLength={240}
                        defaultValue={role.description ?? ""}
                    />

                    {permissions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            There are no permissions yet.{" "}
                            <Link
                                href="/admin/permissions"
                                className="underline underline-offset-4"
                            >
                                Create one
                            </Link>
                            .
                        </p>
                    ) : (
                        <PermissionCheckboxes
                            showKeys
                            groups={groupByCategory(permissions)}
                        />
                    )}
                </EditRoleForm>
            </Card>
        </div>
    );
}
