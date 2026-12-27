import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { hasPermission } from "@/server/infrastructure/authorization/permissions";

// The admin shell performs request-specific authentication and authorization.
export const instant = false;

const navigation = [
  { href: "/admin/users", label: "Users", permission: "users.manage" },
  { href: "/admin/roles", label: "Roles", permission: "roles.manage" },
  { href: "/admin/permissions", label: "Permissions", permission: "roles.manage" },
];

export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const access = await Promise.all(
    navigation.map(async (item) => ({
      ...item,
      allowed: await hasPermission(session.user.id, item.permission),
    })),
  );

  if (!access.some((item) => item.allowed)) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="font-semibold tracking-tight">
            Nextbase
          </Link>
          <span className="text-sm text-muted-foreground">Administration</span>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 md:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="space-y-1">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Manage
          </p>
          {access
            .filter((item) => item.allowed)
            .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-background hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
