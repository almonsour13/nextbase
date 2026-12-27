import { AccountDetailPage } from "@/features/admin/accounts";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Account details" };

export default async function UsersDetailPage({
    params,
    searchParams,
}: PageProps<"/admin/users/[userId]">) {
    const [{ userId }, { notice }] = await Promise.all([params, searchParams]);
    return <AccountDetailPage role="USER" id={userId} notice={notice} />;
}
