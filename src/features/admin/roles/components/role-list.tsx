"use client";

import { useCan } from "@/shared/components/access";
import { DataTable } from "@/shared/components/data-table";

import { useState } from "react";
import { Input } from "@/shared/components/ui/input";

import Link from "next/link";

import { DeleteRoleButton } from "@/features/admin/roles/components/role-actions";
import { useRoleList } from "@/features/admin/roles/hooks/use-role-list";
import { buttonVariants } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/empty-state";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";

export function RoleList() {
    const { data: roles, error, refetch } = useRoleList();
    const [search, setSearch] = useState("");
    const can = useCan();
    const failure = error ? (
        <QueryError error={error} retry={() => void refetch()} />
    ) : null;
    if (!roles) return failure ?? <PageLoading />;
    const needle = search.trim().toLowerCase();
    const matches = roles.filter(({ name, description }) =>
        `${name} ${description ?? ""}`.toLowerCase().includes(needle),
    );

    return (
        <>
            {failure}
            <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search roles"
                aria-label="Search roles"
                className="sm:max-w-sm"
            />
            {roles.length > 0 && matches.length === 0 ? (
                <EmptyState
                    title="No matching roles"
                    description="Try a different search."
                />
            ) : roles.length === 0 ? (
                <EmptyState
                    title="No roles yet"
                    description="Create one when a feature needs finer access than administrator or user."
                />
            ) : (
                <DataTable
                    caption="Roles"
                    rows={matches}
                    rowKey={(role) => role.id}
                    empty={null}
                    columns={[
                        {
                            header: "Role",
                            className: "w-full whitespace-normal",
                            cell: (role) => (
                                <>
                                    <Link
                                        href={`/admin/roles/${role.id}`}
                                        className="font-medium text-link underline-offset-4 hover:underline"
                                    >
                                        {role.name}
                                    </Link>
                                    <p className="text-xs text-muted-foreground">
                                        {role.description || "No description"}
                                    </p>
                                    <p className="text-xs text-muted-foreground md:hidden">
                                        {role._count.users} users,{" "}
                                        {role._count.permissions} permissions
                                    </p>
                                </>
                            ),
                        },
                        {
                            header: "Users",
                            className: "hidden md:table-cell",
                            cell: (role) => role._count.users,
                        },
                        {
                            header: "Permissions",
                            className: "hidden md:table-cell",
                            cell: (role) =>
                                role.key === "super_admin"
                                    ? "All"
                                    : role._count.permissions,
                        },
                        {
                            header: "Actions",
                            headerContent: (
                                <span className="sr-only">Actions</span>
                            ),
                            cell: (role) =>
                                role.key === "super_admin" || !role.manageable || !can("roles.manage") ? (
                                    <p className="text-right text-xs text-muted-foreground">
                                        {role.key === "super_admin" ? "Protected" : "View only"}
                                    </p>
                                ) : (
                                    <div className="flex justify-end gap-2">
                                        <Link
                                            href={`/admin/roles/${role.id}`}
                                            aria-label={`Edit ${role.name}`}
                                            className={buttonVariants({
                                                variant: "outline",
                                            })}
                                        >
                                            Edit
                                        </Link>
                                        <DeleteRoleButton
                                            roleId={role.id}
                                            name={role.name}
                                        />
                                    </div>
                                ),
                        },
                    ]}
                />
            )}
        </>
    );
}
