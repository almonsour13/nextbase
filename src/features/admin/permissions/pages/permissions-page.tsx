import Link from "next/link";

import { Field } from "@/shared/components/action-form";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    CreatePermissionForm,
    DeletePermissionButton,
} from "@/features/admin/permissions/components/permission-actions";
import { groupByCategory } from "@/features/admin/permissions/group-by-category";
import { listPermissions } from "@/features/admin/permissions/server/permission.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Permissions" };

export async function PermissionsPage() {
    await requireAdminPage();
    const permissions = await listPermissions();
    const groups = groupByCategory(permissions);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Permissions"
                description="Capabilities your own features check with requirePermission()."
            />
            <CreatePermissionForm
                submitLabel="Create permission"
                resetOnSuccess
                className="grid gap-4 space-y-0 rounded-lg border bg-background p-5 sm:grid-cols-2"
            >
                <Field
                    label="Name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="Export reports"
                />
                <Field
                    label="Key"
                    name="key"
                    required
                    maxLength={120}
                    placeholder="reports.export"
                />
                <Field
                    label="Category"
                    name="category"
                    required
                    minLength={2}
                    maxLength={60}
                    list="permission-categories"
                    placeholder="Dashboard"
                    hint="The module it belongs to. Pick one or type a new one."
                />
                <datalist id="permission-categories">
                    {groups.map(([category]) => (
                        <option key={category} value={category} />
                    ))}
                </datalist>
                <Field
                    label="Description"
                    name="description"
                    maxLength={240}
                    className="sm:col-span-2"
                />
            </CreatePermissionForm>
            {permissions.length === 0 ? (
                <EmptyState
                    title="No permissions yet"
                    description="Add one when a feature needs its own access check."
                />
            ) : (
                groups.map(([category, items]) => (
                    <section
                        key={category}
                        aria-label={category}
                        className="space-y-3"
                    >
                        <SectionHeading title={category} />
                        <ul className="divide-y rounded-lg border bg-background">
                            {items.map((permission) => (
                                <li
                                    key={permission.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                                >
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {permission.name}
                                        </p>
                                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                                            {permission.key}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Granted to roles:{" "}
                                            {permission._count.roles}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/admin/permissions/${permission.id}`}
                                            className={buttonVariants({
                                                variant: "outline",
                                                className: "h-9 px-3",
                                            })}
                                        >
                                            Edit
                                        </Link>
                                        <DeletePermissionButton
                                            permissionId={permission.id}
                                            name={permission.name}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))
            )}
        </div>
    );
}
