
import { can } from "@/shared/lib/permissions";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { permissionKeys } from "@/features/admin/permissions/api/permissions-queries";
import { PermissionList } from "@/features/admin/permissions/components/permission-list";
import { getQueryClient } from "@/shared/lib/query-client";
import { serialize } from "@/shared/lib/serialize";
import { PageHeader } from "@/shared/components/page-header";
import { PermissionFormDialog } from "@/features/admin/permissions/components/permission-form-dialog";
import { listPermissions } from "@/features/admin/permissions/server/permission.service";
import { getCurrentAccess, requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Permissions" };

export async function PermissionsPage() {
    await requireAdminPage("permissions.view");
    const queryClient = getQueryClient();
    await queryClient.prefetchQuery({
        queryKey: permissionKeys.list(),
        queryFn: async () => serialize(await listPermissions()),
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="Permissions"
                description="Capabilities your own features check with requirePermission()."
                actions={
                    can(await getCurrentAccess(), "permissions.manage") ? (
                        <PermissionFormDialog />
                    ) : null
                }
            />
            <HydrationBoundary state={dehydrate(queryClient)}>
                <PermissionList />
            </HydrationBoundary>
        </div>
    );
}
