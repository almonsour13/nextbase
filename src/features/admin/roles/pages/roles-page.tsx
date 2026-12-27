
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { roleKeys } from "@/features/admin/roles/api/roles-queries";
import { RoleList } from "@/features/admin/roles/components/role-list";
import { getQueryClient } from "@/shared/lib/query-client";
import { serialize } from "@/shared/lib/serialize";
import { Field } from "@/shared/components/action-form";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import {
    CreateRoleForm,
} from "@/features/admin/roles/components/role-actions";
import { listRoles } from "@/features/admin/roles/server/role.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Roles" };

export async function RolesPage({ searchParams }: PageProps<"/admin/roles">) {
    await requireAdminPage();
    const queryClient = getQueryClient();
    const [{ notice }] = await Promise.all([
        searchParams,
        queryClient.prefetchQuery({
            queryKey: roleKeys.list(),
            queryFn: async () => serialize(await listRoles()),
        }),
    ]);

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
            <HydrationBoundary state={dehydrate(queryClient)}>
                <RoleList />
            </HydrationBoundary>
        </div>
    );
}
