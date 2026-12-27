import { MyAccount } from "@/features/accounts/components/my-account";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata = { title: "My account" };

export default async function MyAccountPage() {
  await requireAdminPage();
  return <MyAccount />;
}
