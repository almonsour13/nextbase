import { AccountDetail } from "@/features/admin/accounts/components/account-detail";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "Account details" };

export default async function AdministratorsDetailPage({
    params,
    searchParams,
}: PageProps<"/admin/admins/[userId]">) {
    const [{ userId }, { notice }] = await Promise.all([params, searchParams]);
    return <AccountDetail role="ADMIN" id={userId} notice={notice} />;
}
