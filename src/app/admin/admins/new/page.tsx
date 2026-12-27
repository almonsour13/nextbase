import { NewAccount } from "@/features/admin/accounts/components/new-account";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Add administrator" };

export default function NewAdministratorsPage() {
    return <NewAccount role="ADMIN" />;
}
