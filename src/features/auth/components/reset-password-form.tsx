"use client";

import { useAuthActions } from "@/features/auth/hooks/use-auth";
import { ActionForm, Field } from "@/shared/components/action-form";

export function ResetPasswordForm({ token }: { token: string }) {
    const { resetPassword } = useAuthActions();

    return (
        <ActionForm
            action={resetPassword}
            submitLabel="Set new password"
            submitClassName="w-full"
        >
            <input type="hidden" name="token" value={token} />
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
