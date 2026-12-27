import { AccountListPage } from "@/features/admin/accounts";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Users" };

export default async function UsersPage({
    searchParams,
}: PageProps<"/admin/users">) {
    return <AccountListPage role="USER" searchParams={await searchParams} />;
}
