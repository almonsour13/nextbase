import { ActionForm, Field } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { createAccountAction } from "@/features/admin/accounts/actions";
import type { AccountRole } from "@/features/admin/accounts/schemas";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

export async function NewAccount({ role }: { role: AccountRole }) {
    await requireAdminPage();

    return (
        <div className="max-w-xl space-y-6">
            <PageHeader
                title={role === "ADMIN" ? "Add administrator" : "Add user"}
                description="Set a temporary password and share it securely. Ask the person to change it after signing in."
            />
            <ActionForm
                action={createAccountAction}
                submitLabel="Create account"
                pendingLabel="Creating..."
            >
                <input type="hidden" name="accountRole" value={role} />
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
            </ActionForm>
        </div>
    );
}
