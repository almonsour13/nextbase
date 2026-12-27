import { NewAccountPage } from "@/features/admin/accounts";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Add user" };

export default function NewUsersPage() {
    return <NewAccountPage role="USER" />;
}
