"use client";

import { changePasswordSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthActions } from "@/features/auth/hooks/use-auth";
import { ActionForm, Field } from "@/shared/components/action-form";

export function ChangePasswordForm() {
    const { changePassword } = useAuthActions();

    return (
        <ActionForm
            schema={changePasswordSchema}
            action={changePassword}
            submitLabel="Change password"
        >
            <Field
                label="Current password"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
            />
            <Field
                label="New password"
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
            />
            <Field
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
            />
        </ActionForm>
    );
}
