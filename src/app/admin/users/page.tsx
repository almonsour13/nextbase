import { AccountList } from "@/features/admin/accounts/components/account-list";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Users" };

export default async function UsersPage({
    searchParams,
}: PageProps<"/admin/users">) {
    return <AccountList role="USER" searchParams={await searchParams} />;
}
