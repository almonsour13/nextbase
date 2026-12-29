import { can } from "@/shared/lib/permissions";
import Link from "next/link";

import { activityLabel } from "@/features/admin/activity/activity-labels";
import { listActivity } from "@/features/admin/activity/server/activity.service";
import { formatDateTime } from "@/shared/lib/format";
import { buttonVariants } from "@/shared/components/ui/button";
import { DataTable } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { StatCard } from "@/shared/components/stat-card";
import { accountColumns, getAccountOverview } from "@/features/admin/accounts";
import {
    getCurrentAccess,
    requireAdminPage,
} from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Admin dashboard" };

export async function AdminDashboardPage() {
    await requireAdminPage();
    const {
        activeUsers,
        inactiveUsers,
        suspendedUsers,
        activeAdmins,
        newUsers,
        recent,
    } = await getAccountOverview();
    const access = await getCurrentAccess();
    const { events } = can(access, "activity.view")
        ? await listActivity(1)
        : { events: [] };

    return (
        <div className="space-y-8">
            <PageHeader
                title="Dashboard"
                description="Account status and recent changes."
                actions={
                    <>
                        {can(access, "users.view", "users.manage") ? (
                            <Link
                                href="/admin/users/new"
                                className={buttonVariants()}
                            >
                                Add user
                            </Link>
                        ) : null}
                        {can(access, "roles.view", "roles.manage") ? (
                            <Link
                                href="/admin/roles?new=1"
                                className={buttonVariants({
                                    variant: "outline",
                                })}
                            >
                                New role
                            </Link>
                        ) : null}
                    </>
                }
            />
            <section
                aria-label="Account totals"
                className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5"
            >
                {activeUsers !== null ? (
                    <StatCard
                        label="Active users"
                        value={activeUsers}
                        href="/admin/users?status=ACTIVE"
                    />
                ) : null}
                {newUsers !== null ? (
                    <StatCard
                        label="New users"
                        value={newUsers}
                        description="Registered in the last 30 days"
                        href="/admin/users?sort=createdAt&dir=desc"
                    />
                ) : null}
                {inactiveUsers !== null ? (
                    <StatCard
                        label="Inactive users"
                        value={inactiveUsers}
                        description="Cannot sign in"
                        href="/admin/users?status=INACTIVE"
                    />
                ) : null}
                {suspendedUsers !== null ? (
                    <StatCard
                        label="Suspended users"
                        value={suspendedUsers}
                        description="Cannot sign in"
                        href="/admin/users?status=SUSPENDED"
                    />
                ) : null}
                {activeAdmins !== null ? (
                    <StatCard
                        label="Active administrators"
                        value={activeAdmins}
                        href="/admin/admins?status=ACTIVE"
                    />
                ) : null}
            </section>
            {can(access, "users.view") || can(access, "admins.view") ? (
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
            ) : null}
            {can(access, "activity.view") ? (
                <section className="space-y-4">
                    <SectionHeading title="Recent activity" />
                    {events.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No activity yet.
                        </p>
                    ) : (
                        <ul className="divide-y rounded-xl border bg-card">
                            {events.slice(0, 5).map((event) => (
                                <li
                                    key={event.id}
                                    className="px-4 py-3 text-sm"
                                >
                                    <span className="font-medium">
                                        {activityLabel(event.action)}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {" by "}
                                        {event.actor?.name ||
                                            event.actor?.email ||
                                            "unknown user"}
                                        {", "}
                                        {formatDateTime(event.createdAt)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Link
                        href="/admin/activity"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        View all activity
                    </Link>
                </section>
            ) : null}
        </div>
    );
}
