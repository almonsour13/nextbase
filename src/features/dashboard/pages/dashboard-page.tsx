import Link from "next/link";

import { findAccessSummary } from "@/features/dashboard/server/dashboard.repository";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { formatDate } from "@/shared/lib/format";
import { requireMemberPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Dashboard" };

export async function DashboardPage() {
    const user = await requireMemberPage();
    const account = await findAccessSummary(user.id);

    if (!account) return null;

    const roles = account.roles.map(({ role }) => role);
    const firstName = user.name?.trim().split(/\s+/)[0] || "there";
    const details = [
        ["Name", user.name || "Not provided"],
        ["Email", user.email || "Not provided"],
        ["Member since", formatDate(account.createdAt)],
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Welcome back, ${firstName}.`}
                description="Your account and access at a glance."
            />
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <Card>
                    <SectionHeading title="Account" />
                    <dl className="space-y-2 text-sm">
                        {details.map(([term, value]) => (
                            <div key={term} className="flex gap-4">
                                <dt className="w-28 shrink-0 text-muted-foreground">
                                    {term}
                                </dt>
                                <dd className="min-w-0 truncate">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                            Roles
                        </span>
                        {roles.length === 0 ? (
                            <span className="text-sm">None assigned</span>
                        ) : (
                            roles.map((role) => (
                                <Badge key={role.id}>{role.name}</Badge>
                            ))
                        )}
                    </div>
                </Card>
                <Card>
                    <SectionHeading title="Quick links" />
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/dashboard/account"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Edit profile and password
                        </Link>
                    </div>
                </Card>
            </div>
            {/* Application-specific content goes here. */}
        </div>
    );
}
