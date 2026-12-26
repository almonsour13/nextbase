import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { getUserPermissions, hasPermission } from "@/server/infrastructure/authorization/permissions";
import { prisma } from "@/server/infrastructure/prisma/client";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [roles, permissions, canManageUsers, canManageRoles] = await Promise.all([
    prisma.userRole.findMany({
      where: { userId: session.user.id },
      orderBy: { assignedAt: "asc" },
      select: { role: { select: { name: true } } },
    }),
    getUserPermissions(session.user.id),
    hasPermission(session.user.id, "users.manage"),
    hasPermission(session.user.id, "roles.manage"),
  ]);

  return (
    <DashboardShell
      userName={session.user.name ?? null}
      userEmail={session.user.email ?? null}
      roleNames={roles.map(({ role }) => role.name)}
      permissionCount={permissions.length}
      canAccessAdministration={canManageUsers || canManageRoles}
    >
      {children}
    </DashboardShell>
  );
}
