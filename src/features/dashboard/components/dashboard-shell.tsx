import type { ReactNode } from "react";
import Link from "next/link";
import { signOut } from "@/auth";

type DashboardShellProps = {
  children: ReactNode;
  userName: string | null;
  userEmail: string | null;
  roleNames: string[];
  permissionCount: number;
  canAccessAdministration: boolean;
};

const navigation = [
  { href: "/dashboard", label: "Overview" },
  { href: "/admin", label: "Administration", adminOnly: true },
] as const;

export function DashboardShell({
  children,
  userName,
  userEmail,
  roleNames,
  permissionCount,
  canAccessAdministration,
}: DashboardShellProps) {
  const displayName = userName?.trim() || userEmail || "Account";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const visibleNavigation = navigation.filter(
    (item) => !("adminOnly" in item) || canAccessAdministration,
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-background lg:flex">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/dashboard" className="text-base font-semibold tracking-tight">
            Nextbase
          </Link>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          <div>
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workspace
            </p>
            <nav aria-label="Main navigation" className="mt-3 space-y-1">
              {visibleNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.href === "/dashboard" ? "page" : undefined}
                  className={item.href === "/dashboard"
                    ? "flex items-center rounded-md bg-muted px-3 py-2.5 text-sm font-medium text-foreground"
                    : "flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm font-medium">Your access</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {roleNames.length} {roleNames.length === 1 ? "role" : "roles"} · {permissionCount} effective {permissionCount === 1 ? "permission" : "permissions"}
            </p>
          </div>
        </div>

        <div className="border-t p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
              {initials || "NB"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{userEmail || "Signed in"}</p>
            </div>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
            className="mt-3"
          >
            <button
              type="submit"
              className="w-full rounded-md px-3 py-2 text-left text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/dashboard" className="text-sm font-semibold tracking-tight lg:hidden">
                Nextbase
              </Link>
              <span className="hidden text-sm text-muted-foreground lg:inline">Workspace</span>
              <span className="text-sm font-medium lg:hidden">Dashboard</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden max-w-56 truncate text-sm text-muted-foreground sm:inline">
                {userEmail || displayName}
              </span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
                className="lg:hidden"
              >
                <button type="submit" className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted">
                  Sign out
                </button>
              </form>
            </div>
          </div>
          <nav aria-label="Mobile navigation" className="flex gap-1 overflow-x-auto border-t px-5 py-2 lg:hidden">
            {visibleNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
