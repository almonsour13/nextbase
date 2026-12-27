import { AccountList } from "@/features/admin/accounts/components/account-list";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Administrators" };

export default async function AdministratorsPage({
    searchParams,
}: PageProps<"/admin/admins">) {
    return <AccountList role="ADMIN" searchParams={await searchParams} />;
}
