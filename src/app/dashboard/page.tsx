import type { Metadata } from "next";

import { auth } from "@/auth";
import { prisma } from "@/server/infrastructure/prisma/client";

export const metadata: Metadata = {
  title: "Overview | Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const account = await prisma.user.findUnique({
    where: { id: session.user.id },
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

  if (!account) {
    return null;
  }

  const roles = account.roles.map(({ role }) => role);
  const permissions = [
    ...new Set(
      roles.flatMap((role) =>
        role.permissions.map(({ permission }) => permission.key),
      ),
    ),
  ];
  const displayName = session.user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Workspace overview</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back, {displayName}.
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Your application workspace is ready. This overview provides a starting point
          for the features you add to your project.
        </p>
      </header>

      <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-lg border bg-card p-5">
          <p className="text-sm font-medium text-muted-foreground">Assigned roles</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{roles.length}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {roles.length ? roles.map((role) => role.name).join(", ") : "No roles assigned"}
          </p>
        </article>
        <article className="rounded-lg border bg-card p-5">
          <p className="text-sm font-medium text-muted-foreground">Effective permissions</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{permissions.length}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Combined access granted by your assigned roles
          </p>
        </article>
        <article className="rounded-lg border bg-card p-5">
          <p className="text-sm font-medium text-muted-foreground">Email verification</p>
          <p className="mt-3 text-3xl font-semibold">
            {account.emailVerified ? "Verified" : "Pending"}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Member since {account.createdAt.toLocaleDateString()}
          </p>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <div className="rounded-lg border bg-card p-5 sm:p-6">
          <h2 className="text-base font-semibold">Your workspace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A clean foundation for the next features in your application.
          </p>
          <div className="mt-6 rounded-md border border-dashed p-6 sm:p-8">
            <p className="text-sm font-medium">Ready for your application features</p>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Add project-specific modules, metrics, and workflows here. Nextbase keeps
              this overview intentionally generic so it can be reused across projects.
            </p>
          </div>
        </div>

        <aside className="rounded-lg border bg-card p-5 sm:p-6">
          <h2 className="text-base font-semibold">Account details</h2>
          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Name</dt>
              <dd className="mt-1 text-sm">{session.user.name || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Email</dt>
              <dd className="mt-1 break-all text-sm">{session.user.email || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">User ID</dt>
              <dd className="mt-1 break-all font-mono text-xs">{session.user.id}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="rounded-lg border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Access assigned to you</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your current roles and effective permission keys.
            </p>
          </div>
          <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
            {roles.length} {roles.length === 1 ? "role" : "roles"}
          </span>
        </div>
        {roles.length === 0 ? (
          <p className="mt-5 text-sm text-muted-foreground">
            No roles have been assigned to this account.
          </p>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            {roles.map((role) => (
              <span key={role.id} className="rounded-md border px-3 py-1.5 text-sm">
                {role.name}
              </span>
            ))}
          </div>
        )}
        {permissions.length > 0 && (
          <div className="mt-5 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground">Permission keys</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {permissions.map((permission) => (
                <code key={permission} className="rounded bg-muted px-2 py-1 text-xs">
                  {permission}
                </code>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
