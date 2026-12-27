import type { ReactNode } from "react";

import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";

type AdminShellProps = {
    children: ReactNode;
    userName: string | null;
    userEmail: string | null;
};

/** Administrator application shell; route authorization stays in the admin layout. */
export function AdminShell({ children, userName, userEmail }: AdminShellProps) {
    return (
        <DashboardShell area="admin" userName={userName} userEmail={userEmail}>
            {children}
        </DashboardShell>
    );
}
