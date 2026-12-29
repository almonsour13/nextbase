import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { Field, HiddenField } from "@/shared/components/action-form";

/** Shared by the "new account" page and dialog. */
export function NewAccountFields({ role }: { role: AccountRole }) {
    return (
        <>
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
        </>
    );
}
