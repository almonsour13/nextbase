import Link from "next/link";

import type { Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Account } from "@/features/admin/accounts/service";
import { formatDate } from "@/lib/format";

export const accountPath = (account: Pick<Account, "id" | "accountRole">) =>
    `/admin/${account.accountRole === "ADMIN" ? "admins" : "users"}/${account.id}`;

export const accountColumns: Column<Account>[] = [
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
    { header: "Email", cell: (account) => account.email ?? "None" },
    {
        header: "Status",
        cell: (account) => <StatusBadge status={account.status} />,
    },
    { header: "Registered", cell: (account) => formatDate(account.createdAt) },
    {
        header: "Last sign-in",
        cell: (account) => formatDate(account.lastLoginAt),
    },
];
