"use client";

import { resetPasswordSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthActions } from "@/features/auth/hooks/use-auth";
import {
    ActionForm,
    Field,
    HiddenField,
} from "@/shared/components/action-form";

export function ResetPasswordForm({ token }: { token: string }) {
    const { resetPassword } = useAuthActions();

    return (
        <ActionForm
            schema={resetPasswordSchema}
            action={resetPassword}
            submitLabel="Set new password"
            submitClassName="w-full"
        >
            <HiddenField name="token" value={token} />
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
