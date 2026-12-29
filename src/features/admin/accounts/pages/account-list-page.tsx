import { can, managePermission, viewPermission } from "@/shared/lib/permissions";
import { buttonVariants } from "@/shared/components/ui/button";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import {
    accountKeys,
    parseAccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import { NewAccountDialog } from "@/features/admin/accounts/components/new-account-dialog";
import { AccountList } from "@/features/admin/accounts/components/account-list";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { listAccounts } from "@/features/admin/accounts/server/account.service";
import { getCurrentAccess, requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import { getQueryClient } from "@/shared/lib/query-client";
import { serialize } from "@/shared/lib/serialize";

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
    await requireAdminPage(viewPermission(role));
    const { title, add, description } = copy[role];
    const access = await getCurrentAccess();
    const queryClient = getQueryClient();
    const filters = parseAccountFilters(searchParams);

    await queryClient.prefetchQuery({
        queryKey: accountKeys.list(role, filters),
        queryFn: async () => {
            const { accounts, total, page, totalPages } = await listAccounts(
                role,
                searchParams,
            );
            return serialize({ accounts, total, page, totalPages });
        },
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title={title}
                description={description}
                actions={
                    <>
                        {can(access, "users.export") ? (
                        <a
                            href={`/api/v1/admin/accounts/export?accountRole=${role}`}
                            download
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Export CSV
                        </a>
                        ) : null}
                        {can(access, managePermission(role)) ? (
                            <NewAccountDialog role={role} label={add} />
                        ) : null}
                    </>
                }
            />
            <Notice value={searchParams.notice} />

            <HydrationBoundary state={dehydrate(queryClient)}>
                <AccountList
                    role={role}
                    title={title}
                    timeZone={process.env.APP_TIMEZONE || "UTC"}
                />
            </HydrationBoundary>
        </div>
    );
}
