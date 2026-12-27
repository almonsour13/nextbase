import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionForm, Field } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { updateRoleAction } from "@/features/admin/roles/actions";
import { groupByCategory } from "@/features/admin/permissions/group-by-category";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Edit role" };

export async function RoleDetailPage({
    params,
}: PageProps<"/admin/roles/[roleId]">) {
    await requireAdminPage();
    const { roleId } = await params;
    const [role, permissions] = await Promise.all([
        prisma.role.findUnique({
            where: { id: roleId },
            include: { permissions: true },
        }),
        prisma.permission.findMany(),
    ]);
    if (!role) notFound();

    const granted = new Set(
        role.permissions.map(({ permissionId }) => permissionId),
    );

    return (
        <div className="max-w-2xl space-y-6">
            <Link
                href="/admin/roles"
                className="text-sm text-muted-foreground hover:underline"
            >
                Back to roles
            </Link>
            <PageHeader title={role.name} description={role.key} />
            <ActionForm action={updateRoleAction} submitLabel="Save role">
                <input type="hidden" name="roleId" value={role.id} />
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
                    groupByCategory(permissions).map(([category, items]) => (
                        <fieldset
                            key={category}
                            className="rounded-lg border bg-background p-4"
                        >
                            <legend className="px-1 text-sm font-semibold">
                                {category}
                            </legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {items.map((permission) => (
                                    <label
                                        key={permission.id}
                                        className="flex items-start gap-3 text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            name="permissionIds"
                                            value={permission.id}
                                            defaultChecked={granted.has(
                                                permission.id,
                                            )}
                                            className="mt-0.5 size-4 accent-primary"
                                        />
                                        <span>
                                            <span className="block font-medium">
                                                {permission.name}
                                            </span>
                                            <span className="block font-mono text-xs text-muted-foreground">
                                                {permission.key}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ))
                )}
            </ActionForm>
        </div>
    );
}
