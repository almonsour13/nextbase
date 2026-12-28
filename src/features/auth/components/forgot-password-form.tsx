"use client";

import { forgotPasswordSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthActions } from "@/features/auth/hooks/use-auth";
import { ActionForm, Field } from "@/shared/components/action-form";

export function ForgotPasswordForm() {
    const { forgotPassword } = useAuthActions();

    return (
        <ActionForm
            schema={forgotPasswordSchema}
            action={forgotPassword}
            submitLabel="Send reset link"
            pendingLabel="Sending..."
            submitClassName="w-full"
        >
            <Field
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
            />
        </ActionForm>
    );
}
