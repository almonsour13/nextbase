import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionForm, Field } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { updatePermissionAction } from "@/features/admin/permissions/actions";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Edit permission" };

export async function PermissionDetailPage({
    params,
}: PageProps<"/admin/permissions/[permissionId]">) {
    await requireAdminPage();
    const { permissionId } = await params;
    const [permission, categories] = await Promise.all([
        prisma.permission.findUnique({ where: { id: permissionId } }),
        prisma.permission.findMany({
            distinct: ["category"],
            select: { category: true },
            orderBy: { category: "asc" },
        }),
    ]);
    if (!permission) notFound();

    return (
        <div className="max-w-xl space-y-6">
            <Link
                href="/admin/permissions"
                className="text-sm text-muted-foreground hover:underline"
            >
                Back to permissions
            </Link>
            <PageHeader title={permission.name} description={permission.key} />
            <ActionForm
                action={updatePermissionAction}
                submitLabel="Save changes"
            >
                <input
                    type="hidden"
                    name="permissionId"
                    value={permission.id}
                />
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
            </ActionForm>
            <p className="text-sm text-muted-foreground">
                The key cannot change, because application code checks it.
            </p>
        </div>
    );
}
