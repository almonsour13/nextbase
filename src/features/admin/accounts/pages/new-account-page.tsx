import { Card } from "@/shared/components/ui/card";
import { managePermission } from "@/shared/lib/permissions";
import { NewAccountFields } from "@/features/admin/accounts/components/new-account-fields";
import { PageHeader } from "@/shared/components/page-header";
import { CreateAccountForm } from "@/features/admin/accounts/components/account-actions";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

export async function NewAccountPage({ role }: { role: AccountRole }) {
    await requireAdminPage(managePermission(role));

    return (
        <div className="mx-auto w-full max-w-[640px] space-y-6">
            <PageHeader
                title={role === "ADMIN" ? "Add administrator" : "Add user"}
                description="Set a temporary password and share it securely. Ask the person to change it after signing in."
            />
            <Card>
                <CreateAccountForm
                    submitLabel="Create account"
                    pendingLabel="Creating..."
                >
                    <NewAccountFields role={role} />
                </CreateAccountForm>
            </Card>
        </div>
    );
}
