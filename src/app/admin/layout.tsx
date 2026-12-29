import { AccessProvider } from "@/shared/components/access";
import { AdminShell } from "@/layouts/admin";
import {
    getCurrentAccess,
    requireAdminPage,
} from "@/server/infrastructure/authorization/guards";

// Authentication is request-specific.
export const instant = false;

// Layouts are not re-run on every navigation, so each page also calls a guard.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
    const user = await requireAdminPage();

    return (
        <AccessProvider access={await getCurrentAccess()}>
            <AdminShell userName={user.name} userEmail={user.email}>
                {children}
            </AdminShell>
        </AccessProvider>
    );
}
