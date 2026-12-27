import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { requireMemberPage } from "@/server/infrastructure/authorization/guards";

// Authentication is request-specific.
export const instant = false;

// Layouts are not re-run on every navigation, so each page also calls a guard.
export default async function DashboardLayout({
    children,
}: LayoutProps<"/dashboard">) {
    const user = await requireMemberPage();

    return (
        <DashboardShell
            area="dashboard"
            userName={user.name}
            userEmail={user.email}
        >
            {children}
        </DashboardShell>
    );
}
