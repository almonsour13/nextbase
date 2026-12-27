import type { Metadata } from "next";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatCard } from "@/components/shared/stat-card";
import { formatDate } from "@/lib/format";
import { requireMemberPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata: Metadata = {
    title: "Dashboard",
};

export default async function DashboardPage() {
    const user = await requireMemberPage();

    const account = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
            createdAt: true,
            emailVerified: true,
            roles: {
                orderBy: { assignedAt: "asc" },
                select: {
                    role: {
                        select: {
                            id: true,
                            name: true,
                            permissions: {
                                select: {
                                    permission: { select: { key: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!account) return null;

    const roles = account.roles.map(({ role }) => role);
    const permissions = [
        ...new Set(
            roles.flatMap((role) =>
                role.permissions.map(({ permission }) => permission.key),
            ),
        ),
    ];
    const displayName = user.name?.trim().split(/\s+/)[0] || "there";

    return (
        <div className="space-y-8">
            <PageHeader
                eyebrow="Workspace overview"
                title={`Welcome back, ${displayName}.`}
                description="Your account and access at a glance. Add project-specific modules as your application grows."
            />

            <section
                aria-label="Account summary"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
                <StatCard
                    label="Assigned roles"
                    value={roles.length}
                    description={
                        roles.length
                            ? roles.map((role) => role.name).join(", ")
                            : "No roles assigned"
                    }
                />
                <StatCard
                    label="Effective permissions"
                    value={permissions.length}
                    description="Combined access granted by your assigned roles"
                />
                <StatCard
                    label="Email verification"
                    value={account.emailVerified ? "Verified" : "Pending"}
                    description={`Member since ${formatDate(account.createdAt)}`}
                />
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
                <div className="space-y-5 rounded-lg border bg-card p-5 sm:p-6">
                    <SectionHeading
                        title="Your workspace"
                        description="A neutral starting point for the features in your application."
                    />
                    <EmptyState
                        title="Ready for your application features"
                        description="Add project-specific modules, metrics, and workflows here. Nextbase keeps this overview domain-neutral so it can be reused across projects."
                    />
                </div>

                <aside className="rounded-lg border bg-card p-5 sm:p-6">
                    <SectionHeading title="Account details" />
                    <dl className="mt-5 space-y-4">
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">
                                Name
                            </dt>
                            <dd className="mt-1 text-sm">
                                {user.name || "Not provided"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">
                                Email
                            </dt>
                            <dd className="mt-1 break-all text-sm">
                                {user.email || "Not provided"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">
                                User ID
                            </dt>
                            <dd className="mt-1 break-all font-mono text-xs">
                                {user.id}
                            </dd>
                        </div>
                    </dl>
                </aside>
            </section>

            <section className="space-y-5 rounded-lg border bg-card p-5 sm:p-6">
                <SectionHeading
                    title="Access assigned to you"
                    description="Your current roles and effective permission keys."
                />
                {roles.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No roles have been assigned to this account.
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {roles.map((role) => (
                            <span
                                key={role.id}
                                className="rounded-md border px-3 py-1.5 text-sm"
                            >
                                {role.name}
                            </span>
                        ))}
                    </div>
                )}
                {permissions.length > 0 ? (
                    <div className="border-t pt-4">
                        <p className="text-xs font-medium text-muted-foreground">
                            Permission keys
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {permissions.map((permission) => (
                                <code
                                    key={permission}
                                    className="rounded bg-muted px-2 py-1 text-xs"
                                >
                                    {permission}
                                </code>
                            ))}
                        </div>
                    </div>
                ) : null}
            </section>
        </div>
    );
}
