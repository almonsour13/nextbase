import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { prisma } from "@/server/infrastructure/prisma/client";

// Authentication and user permissions are request-specific.
export const instant = false;

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      roles: {
        orderBy: { assignedAt: "asc" },
        select: {
          role: {
            select: {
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

  if (!user) {
    redirect("/login");
  }

  const permissions = [
    ...new Set(
      user.roles.flatMap(({ role }) =>
        role.permissions.map(({ permission }) => permission.key),
      ),
    ),
  ];

  return (
    <DashboardShell
      userName={session.user.name ?? null}
      userEmail={session.user.email ?? null}
      roleNames={user.roles.map(({ role }) => role.name)}
      permissionCount={permissions.length}
      canAccessAdministration={
        permissions.includes("users.manage") || permissions.includes("roles.manage")
      }
    >
      {children}
    </DashboardShell>
  );
}
