"use client";

import Link from "next/link";

import { DeleteRoleButton } from "@/features/admin/roles/components/role-actions";
import { useRoleList } from "@/features/admin/roles/hooks/use-role-list";
import { EmptyState } from "@/shared/components/empty-state";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";
import { buttonVariants } from "@/shared/components/ui/button";

export function RoleList() {
    const { data: roles, error, refetch } = useRoleList();
    const failure = error ? (
        <QueryError error={error} retry={() => void refetch()} />
    ) : null;
    if (!roles) return failure ?? <PageLoading />;

    return (
        <>
            {failure}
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
        </>
    );
}
