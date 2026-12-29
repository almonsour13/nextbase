import { Avatar } from "@/shared/components/ui/avatar";
import Link from "next/link";

import type { Column } from "@/shared/components/data-table";
import { StatusBadge } from "@/shared/components/status-badge";
import { accountPath } from "@/features/admin/accounts/account-paths";
import type { AccountListItem } from "@/features/admin/accounts/types/account.types";
import { formatDate } from "@/shared/lib/format";

const roleNames = (account: AccountListItem) =>
    account.roles?.map(({ role }) => role.name).join(", ") || "No role";

export const getAccountColumns = (
    timeZone?: string,
    showRole = false,
): Column<AccountListItem>[] => [
    {
        header: "Name",
        // Takes the spare width on phones so long values truncate.
        className: "w-full max-w-0 md:w-auto md:max-w-none",
        cell: (account) => (
            <div className="flex min-w-0 items-center gap-2">
                <Avatar name={account.name || account.email || "?"} />
                <div className="min-w-0">
                    <Link
                        href={accountPath(account)}
                        className="block truncate font-medium text-link underline-offset-4 hover:underline"
                    >
                        {account.name || "Unnamed account"}
                    </Link>
                    <div className="space-y-1 md:hidden">
                        <p className="truncate text-xs text-muted-foreground">
                            {account.email ?? "None"}
                        </p>
                        {showRole ? (
                            <p className="truncate text-xs">
                                {roleNames(account)}
                            </p>
                        ) : null}
                        <StatusBadge status={account.status} />
                    </div>
                </div>
            </div>
        ),
    },
    {
        header: "Email",
        className: "hidden md:table-cell",
        cell: (account) => account.email ?? "None",
    },
    ...(showRole
        ? [
              {
                  header: "Role",
                  className: "hidden md:table-cell",
                  cell: roleNames,
              },
          ]
        : []),
    {
        header: "Status",
        className: "hidden md:table-cell",
        cell: (account) => <StatusBadge status={account.status} />,
    },
    {
        header: "Registered",
        className: "hidden lg:table-cell",
        cell: (account) => formatDate(account.createdAt, timeZone),
    },
    {
        header: "Last sign-in",
        className: "hidden lg:table-cell",
        cell: (account) => formatDate(account.lastLoginAt, timeZone),
    },
];

export const accountColumns = getAccountColumns();
