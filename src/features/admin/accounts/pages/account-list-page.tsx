import Link from "next/link";

import { inputClass } from "@/shared/components/input-class";
import { DataTable } from "@/shared/components/data-table";
import { EmptyState } from "@/shared/components/empty-state";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { accountColumns } from "@/features/admin/accounts/components/account-columns";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { listAccounts } from "@/features/admin/accounts/server/account.service";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

const copy = {
    USER: {
        title: "Users",
        path: "/admin/users",
        add: "Add user",
        description: "People with access to your application.",
    },
    ADMIN: {
        title: "Administrators",
        path: "/admin/admins",
        add: "Add administrator",
        description: "Accounts that can manage everything in this area.",
    },
};

type AccountListProps = {
    role: AccountRole;
    searchParams: Record<string, string | string[] | undefined>;
};

export async function AccountListPage({
    role,
    searchParams,
}: AccountListProps) {
    // Redirect before querying: pages render alongside their layout.
    await requireAdminPage();
    const { title, path, add, description } = copy[role];
    const { accounts, total, page, totalPages, q, status } = await listAccounts(
        role,
        searchParams,
    );
    const pageHref = (target: number) =>
        `${path}?${new URLSearchParams({ q, ...(status ? { status } : {}), page: String(target) })}`;
    const linkClass = buttonVariants({
        variant: "outline",
        className: "h-9 px-3",
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title={title}
                description={description}
                actions={
                    <Link
                        href={`${path}/new`}
                        className={buttonVariants({ className: "h-10 px-4" })}
                    >
                        {add}
                    </Link>
                }
            />
            <Notice value={searchParams.notice} />

            {/* A plain GET form keeps filters in the URL, so results can be shared. */}
            <form action={path} className="flex flex-col gap-2 sm:flex-row">
                <input
                    name="q"
                    type="search"
                    defaultValue={q}
                    placeholder="Search name or email"
                    aria-label="Search name or email"
                    className={`${inputClass} sm:max-w-sm`}
                />
                <select
                    name="status"
                    defaultValue={status ?? ""}
                    aria-label="Status"
                    className={`${inputClass} sm:w-44`}
                >
                    <option value="">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                </select>
                <Button type="submit" variant="outline" className="h-10 px-4">
                    Apply
                </Button>
            </form>

            <DataTable
                caption={title}
                columns={accountColumns}
                rows={accounts}
                rowKey={(account) => account.id}
                empty={
                    <EmptyState
                        title="No accounts found"
                        description={
                            q || status
                                ? "Try a different search or status."
                                : "Accounts will appear here once added."
                        }
                    />
                }
            />

            <nav
                aria-label="Pagination"
                className="flex items-center justify-between gap-3 text-sm"
            >
                <p className="text-muted-foreground">
                    {total} {total === 1 ? "account" : "accounts"}, page {page}{" "}
                    of {totalPages}
                </p>
                <div className="flex gap-2">
                    {page > 1 ? (
                        <Link
                            href={pageHref(Math.min(page - 1, totalPages))}
                            className={linkClass}
                        >
                            Previous
                        </Link>
                    ) : null}
                    {page < totalPages ? (
                        <Link href={pageHref(page + 1)} className={linkClass}>
                            Next
                        </Link>
                    ) : null}
                </div>
            </nav>
        </div>
    );
}
