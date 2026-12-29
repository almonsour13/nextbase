import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";
import { DataTable } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { StatCard } from "@/shared/components/stat-card";
import { accountColumns, getAccountOverview } from "@/features/admin/accounts";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Admin dashboard" };

export async function AdminDashboardPage() {
    await requireAdminPage();
    const { activeUsers, blockedUsers, activeAdmins, newUsers, recent } =
        await getAccountOverview();

    return (
        <div className="space-y-8">
            <PageHeader
                title="Dashboard"
                description="Accounts in your application."
                actions={
                    <>
                        <Link
                            href="/admin/users/new"
                            className={buttonVariants()}
                        >
                            Add user
                        </Link>
                        <Link
                            href="/admin/roles?new=1"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            New role
                        </Link>
                    </>
                }
            />
            <section
                aria-label="Account totals"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                <StatCard
                    label="Active users"
                    value={activeUsers}
                    href="/admin/users?status=ACTIVE"
                />
                <StatCard
                    label="New users"
                    value={newUsers}
                    description="Registered in the last 30 days"
                    href="/admin/users?sort=createdAt&dir=desc"
                />
                <StatCard
                    label="Inactive or suspended"
                    value={blockedUsers}
                    description="Opens all users"
                    href="/admin/users"
                />
                <StatCard
                    label="Active administrators"
                    value={activeAdmins}
                    href="/admin/admins?status=ACTIVE"
                />
            </section>
            <section className="space-y-4">
                <SectionHeading title="Newest accounts" />
                <DataTable
                    caption="Newest accounts"
                    columns={accountColumns}
                    rows={recent}
                    rowKey={(account) => account.id}
                    empty={
                        <p className="text-sm text-muted-foreground">
                            No accounts yet.
                        </p>
                    }
                />
            </section>
        </div>
    );
}
