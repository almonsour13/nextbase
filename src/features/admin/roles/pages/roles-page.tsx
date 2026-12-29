import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { roleKeys } from "@/features/admin/roles/api/roles-queries";
import { RoleList } from "@/features/admin/roles/components/role-list";
import { getQueryClient } from "@/shared/lib/query-client";
import { serialize } from "@/shared/lib/serialize";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import {
    groupByCategory,
    listAllPermissions,
} from "@/features/admin/permissions";
import { RoleFormDialog } from "@/features/admin/roles/components/role-form-dialog";
import { listRoles } from "@/features/admin/roles/server/role.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Roles" };

export async function RolesPage({ searchParams }: PageProps<"/admin/roles">) {
    await requireAdminPage();
    const queryClient = getQueryClient();
    const [{ notice, new: create }, permissions] = await Promise.all([
        searchParams,
        listAllPermissions(),
        queryClient.prefetchQuery({
            queryKey: roleKeys.list(),
            queryFn: async () => serialize(await listRoles()),
        }),
    ]);

    const permissionGroups = groupByCategory(permissions);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Roles"
                description="Optional groups of permissions for your own features. Administrator access is set on each account."
                actions={
                    <RoleFormDialog
                        permissionGroups={permissionGroups}
                        defaultOpen={create === "1"}
                    />
                }
            />
            <Notice value={notice} />
            <HydrationBoundary state={dehydrate(queryClient)}>
                <RoleList permissionGroups={permissionGroups} />
            </HydrationBoundary>
        </div>
    );
}
