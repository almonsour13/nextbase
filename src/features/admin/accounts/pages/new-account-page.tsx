import { Field, HiddenField } from "@/shared/components/action-form";
import { PageHeader } from "@/shared/components/page-header";
import { CreateAccountForm } from "@/features/admin/accounts/components/account-actions";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

export async function NewAccountPage({ role }: { role: AccountRole }) {
    await requireAdminPage();

    return (
        <div className="max-w-xl space-y-6">
            <PageHeader
                title={role === "ADMIN" ? "Add administrator" : "Add user"}
                description="Set a temporary password and share it securely. Ask the person to change it after signing in."
            />
            <CreateAccountForm
                submitLabel="Create account"
                pendingLabel="Creating..."
            >
                <HiddenField name="accountRole" value={role} />
                <Field
                    label="Name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="off"
                />
                <Field
                    label="Email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="off"
                />
                <Field
                    label="Temporary password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    hint="At least 8 characters."
                />
            </CreateAccountForm>
        </div>
    );
}
