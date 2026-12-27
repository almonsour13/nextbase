import Link from "next/link";

import { ActionForm, Field } from "@/components/shared/action-form";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import {
    createPermissionAction,
    deletePermissionAction,
} from "@/features/admin/permissions/actions";
import { groupByCategory } from "@/features/admin/permissions/group-by-category";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Permissions" };

export async function PermissionsPage() {
    await requireAdminPage();
    const permissions = await prisma.permission.findMany({
        include: { _count: { select: { roles: true } } },
    });
    const groups = groupByCategory(permissions);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Permissions"
                description="Capabilities your own features check with requirePermission()."
            />
            <ActionForm
                action={createPermissionAction}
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
            </ActionForm>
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
                                        <ConfirmAction
                                            action={deletePermissionAction}
                                            fields={{
                                                permissionId: permission.id,
                                            }}
                                            label="Delete"
                                            destructive
                                            title={`Delete ${permission.name}?`}
                                            description="It is removed from every role."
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
