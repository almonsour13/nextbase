import Link from "next/link";

import type { Column } from "@/shared/components/data-table";
import { StatusBadge } from "@/shared/components/status-badge";
import { accountPath } from "@/features/admin/accounts/account-paths";
import type { AccountListItem } from "@/features/admin/accounts/types/account.types";
import { formatDate } from "@/shared/lib/format";

export const getAccountColumns = (
    timeZone?: string,
): Column<AccountListItem>[] => [
    {
        header: "Name",
        cell: (account) => (
            <Link
                href={accountPath(account)}
                className="font-medium underline-offset-4 hover:underline"
            >
                {account.name || "Unnamed account"}
            </Link>
        ),
    },
    {
        header: "Email",
        className: "break-all whitespace-normal sm:break-normal",
        cell: (account) => account.email ?? "None",
    },
    {
        header: "Status",
        cell: (account) => <StatusBadge status={account.status} />,
    },
    { header: "Registered", className: "hidden md:table-cell", cell: (account) => formatDate(account.createdAt, timeZone) },
    {
        header: "Last sign-in",
        className: "hidden md:table-cell",
        cell: (account) => formatDate(account.lastLoginAt, timeZone),
    },
];

export const accountColumns = getAccountColumns();
