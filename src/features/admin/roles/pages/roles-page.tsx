import Link from "next/link";

import { ActionForm, Field } from "@/components/shared/action-form";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { EmptyState } from "@/components/shared/empty-state";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
    createRoleAction,
    deleteRoleAction,
} from "@/features/admin/roles/actions";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Roles" };

export async function RolesPage({ searchParams }: PageProps<"/admin/roles">) {
    await requireAdminPage();
    const [{ notice }, roles] = await Promise.all([
        searchParams,
        prisma.role.findMany({
            orderBy: { name: "asc" },
            include: { _count: { select: { users: true, permissions: true } } },
        }),
    ]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Roles"
                description="Optional groups of permissions for your own features. Administrator access is set on each account."
            />
            <Notice value={notice} />
            <ActionForm
                action={createRoleAction}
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
            </ActionForm>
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
                                <ConfirmAction
                                    action={deleteRoleAction}
                                    fields={{ roleId: role.id }}
                                    label="Delete"
                                    destructive
                                    title={`Delete ${role.name}?`}
                                    description="Everyone assigned to this role loses its permissions."
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
