import { MyAccount } from "@/features/accounts/components/my-account";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

/** Administrator self-service account screen, reusing the shared profile experience. */
export async function AdminAccountPage() {
    await requireAdminPage();
    return <MyAccount />;
}
