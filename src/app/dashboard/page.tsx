import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth, signOut } from "@/auth";
import { hasPermission } from "@/server/infrastructure/authorization/permissions";

export const metadata: Metadata = {
  title: "Dashboard | Nextbase",
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const [canManageUsers, canManageRoles] = await Promise.all([
    hasPermission(session.user.id, "users.manage"),
    hasPermission(session.user.id, "roles.manage"),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <p className="text-sm font-semibold">Nextbase</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {(canManageUsers || canManageRoles) && (
            <Link
              href="/admin"
              className="rounded-md border px-3 py-2 text-sm font-medium transition hover:bg-muted"
            >
              Administration
            </Link>
          )}
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="rounded-md border px-3 py-2 text-sm font-medium transition hover:bg-muted"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="py-10">
        <h2 className="text-lg font-semibold">
          Welcome{session.user.name ? `, ${session.user.name}` : ""}.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Authentication is connected. This protected page is a starting point
          for the application dashboard.
        </p>
        <dl className="mt-8 grid gap-4 rounded-lg border p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Account
            </dt>
            <dd className="mt-1 text-sm">{session.user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              User ID
            </dt>
            <dd className="mt-1 break-all font-mono text-xs">
              {session.user.id}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
