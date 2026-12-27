
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { permissionKeys } from "@/features/admin/permissions/api/permissions-queries";
import { PermissionList } from "@/features/admin/permissions/components/permission-list";
import { getQueryClient } from "@/shared/lib/query-client";
import { serialize } from "@/shared/lib/serialize";
import { Field } from "@/shared/components/action-form";
import { PageHeader } from "@/shared/components/page-header";
import {
    CreatePermissionForm,
} from "@/features/admin/permissions/components/permission-actions";
import { listPermissions } from "@/features/admin/permissions/server/permission.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Permissions" };

export async function PermissionsPage() {
    await requireAdminPage();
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
                <Field
                    label="Description"
                    name="description"
                    maxLength={240}
                    className="sm:col-span-2"
                />
            </CreatePermissionForm>
            <HydrationBoundary state={dehydrate(queryClient)}>
                <PermissionList />
            </HydrationBoundary>
        </div>
    );
}
