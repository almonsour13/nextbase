import Link from "next/link";

import { Field } from "@/shared/components/action-form";
import { EmptyState } from "@/shared/components/empty-state";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    CreateRoleForm,
    DeleteRoleButton,
} from "@/features/admin/roles/components/role-actions";
import { listRoles } from "@/features/admin/roles/server/role.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Roles" };

export async function RolesPage({ searchParams }: PageProps<"/admin/roles">) {
    await requireAdminPage();
    const [{ notice }, roles] = await Promise.all([searchParams, listRoles()]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Roles"
                description="Optional groups of permissions for your own features. Administrator access is set on each account."
            />
            <Notice value={notice} />
            <CreateRoleForm
                submitLabel="Create role"
                resetOnSuccess
                className="grid gap-4 space-y-0 rounded-lg border bg-background p-5 sm:grid-cols-2"
            >
                <Field
                    label="Name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="Project editor"
                />
                <Field
                    label="Key"
                    name="key"
                    required
                    maxLength={120}
                    placeholder="project.editor"
                />
                <Field
                    label="Description"
                    name="description"
                    maxLength={240}
                    className="sm:col-span-2"
                />
            </CreateRoleForm>
            {roles.length === 0 ? (
                <EmptyState
                    title="No roles yet"
                    description="Create one when a feature needs finer access than administrator or user."
                />
            ) : (
                <ul className="divide-y rounded-lg border bg-background">
                    {roles.map((role) => (
                        <li
                            key={role.id}
                            className="flex flex-wrap items-center justify-between gap-4 p-5"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={`/admin/roles/${role.id}`}
                                    className="text-sm font-semibold underline-offset-4 hover:underline"
                                >
                                    {role.name}
                                </Link>
                                <p className="mt-1 font-mono text-xs text-muted-foreground">
                                    {role.key}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Users: {role._count.users}. Permissions:{" "}
                                    {role._count.permissions}.
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Link
                                    href={`/admin/roles/${role.id}`}
                                    className={buttonVariants({
                                        variant: "outline",
                                        className: "h-9 px-3",
                                    })}
                                >
                                    Edit
                                </Link>
                                <DeleteRoleButton
                                    roleId={role.id}
                                    name={role.name}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
