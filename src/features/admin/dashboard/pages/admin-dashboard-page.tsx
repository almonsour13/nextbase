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
            />
            <section
                aria-label="Account totals"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                <StatCard label="Active users" value={activeUsers} />
                <StatCard
                    label="New users"
                    value={newUsers}
                    description="Registered in the last 30 days"
                />
                <StatCard label="Inactive or suspended" value={blockedUsers} />
                <StatCard label="Active administrators" value={activeAdmins} />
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
