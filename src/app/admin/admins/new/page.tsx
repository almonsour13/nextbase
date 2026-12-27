import { NewAccountPage } from "@/features/admin/accounts";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Add administrator" };

export default function NewAdministratorsPage() {
    return <NewAccountPage role="ADMIN" />;
}
