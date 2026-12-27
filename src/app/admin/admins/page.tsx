import { AccountListPage } from "@/features/admin/accounts";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Administrators" };

export default async function AdministratorsPage({
    searchParams,
}: PageProps<"/admin/admins">) {
    return <AccountListPage role="ADMIN" searchParams={await searchParams} />;
}
