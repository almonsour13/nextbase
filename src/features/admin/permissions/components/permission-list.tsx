"use client";

import { useCan } from "@/shared/components/access";
import { DataTable } from "@/shared/components/data-table";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { DeletePermissionButton } from "@/features/admin/permissions/components/permission-actions";
import { PermissionFormDialog } from "@/features/admin/permissions/components/permission-form-dialog";
import { groupByCategory } from "@/features/admin/permissions/group-by-category";
import { usePermissionList } from "@/features/admin/permissions/hooks/use-permission-list";
import { EmptyState } from "@/shared/components/empty-state";
import { Input } from "@/shared/components/ui/input";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";
import { SectionHeading } from "@/shared/components/section-heading";

export function PermissionList() {
    const canManage = useCan()("permissions.manage");
    const search = useSearchParams().get("q") ?? "";
    const { data: permissions, error, refetch } = usePermissionList();
    const failure = error ? (
        <QueryError error={error} retry={() => void refetch()} />
    ) : null;
    if (!permissions) return failure ?? <PageLoading />;

    // The whole list is loaded, so searching filters it here without a request.
    const needle = search.trim().toLowerCase();
    const matches = permissions.filter(({ name, key, category }) =>
        [name, key, category].some((value) =>
            value.toLowerCase().includes(needle),
        ),
    );

    return (
        <>
            {failure}
            <datalist id="permission-categories">
                {groupByCategory(permissions).map(([category]) => (
                    <option key={category} value={category} />
                ))}
            </datalist>
            <Input
                type="search"
                value={search}
                maxLength={100}
                onChange={(event) => {
                    const value = event.target.value;
                    window.history.replaceState(
                        null,
                        "",
                        value
                            ? `?${new URLSearchParams({ q: value })}`
                            : window.location.pathname,
                    );
                }}
                placeholder="Search permissions"
                aria-label="Search permissions"
                className="sm:max-w-sm"
            />
            {matches.length === 0 ? (
                <EmptyState
                    title={
                        needle
                            ? "No matching permissions"
                            : "No permissions yet"
                    }
                    description={
                        needle
                            ? "Try a different search."
                            : "Add one when a feature needs its own access check."
                    }
                />
            ) : (
                groupByCategory(matches).map(([category, items]) => (
                    <section
                        key={category}
                        aria-label={category}
                        className="space-y-3"
                    >
                        <SectionHeading title={category} />
                        <DataTable
                            caption={`${category} permissions`}
                            rows={items}
                            rowKey={(permission) => permission.id}
                            empty={null}
                            columns={[
                                {
                                    header: "Permission",
                                    className: "w-1/2 whitespace-normal",
                                    cell: (permission) => (
                                        <>
                                            {canManage ? (
<Link
                                                href={`/admin/permissions/${permission.id}`}
                                                className="font-medium text-link underline-offset-4 hover:underline"
                                            >
                                                {permission.name}
                                            </Link>
) : (
<span className="font-medium">{permission.name}</span>
)}
                                            <p className="font-mono text-xs break-all text-muted-foreground">
                                                {permission.key}
                                            </p>
                                        </>
                                    ),
                                },
                                {
                                    header: "Used by",
                                    className:
                                        "hidden w-1/2 whitespace-normal md:table-cell",
                                    cell: (permission) =>
                                        permission.roles
                                            ?.map(({ role }) => role.name)
                                            .join(", ") || "No roles",
                                },
                                ...(canManage ? [
{
                                    header: "Actions",
                                    headerContent: (
                                        <span className="sr-only">Actions</span>
                                    ),
                                    cell: (permission: (typeof items)[number]) => (
                                        <div className="flex justify-end gap-2">
                                            <PermissionFormDialog
                                                permission={permission}
                                            />
                                            <DeletePermissionButton
                                                permissionId={permission.id}
                                                name={permission.name}
                                            />
                                        </div>
                                    ),
                                }
] : []),
                            ]}
                        />
                    </section>
                ))
            )}
        </>
    );
}
