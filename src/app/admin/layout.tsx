import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Authentication is request-specific.
export const instant = false;

// Layouts are not re-run on every navigation, so each page also calls a guard.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdminPage();

  return (
    <DashboardShell area="admin" userName={user.name} userEmail={user.email}>
      {children}
    </DashboardShell>
  );
}
