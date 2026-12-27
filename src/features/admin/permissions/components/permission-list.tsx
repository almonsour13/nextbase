"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { DeletePermissionButton } from "@/features/admin/permissions/components/permission-actions";
import { groupByCategory } from "@/features/admin/permissions/group-by-category";
import { usePermissionList } from "@/features/admin/permissions/hooks/use-permission-list";
import { EmptyState } from "@/shared/components/empty-state";
import { inputClass } from "@/shared/components/input-class";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";
import { SectionHeading } from "@/shared/components/section-heading";
import { buttonVariants } from "@/shared/components/ui/button";

export function PermissionList() {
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
            <input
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
                className={`${inputClass} sm:max-w-sm`}
            />
            {matches.length === 0 ? (
                <EmptyState
                    title={needle ? "No matching permissions" : "No permissions yet"}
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
                        <ul className="divide-y rounded-lg border bg-background">
                            {items.map((permission) => (
                                <li
                                    key={permission.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                                >
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {permission.name}
                                        </p>
                                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                                            {permission.key}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Granted to roles:{" "}
                                            {permission._count.roles}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/admin/permissions/${permission.id}`}
                                            className={buttonVariants({
                                                variant: "outline",
                                                className: "h-9 px-3",
                                            })}
                                        >
                                            Edit
                                        </Link>
                                        <DeletePermissionButton
                                            permissionId={permission.id}
                                            name={permission.name}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))
            )}
        </>
    );
}
