import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionForm, Field } from "@/components/shared/action-form";
import { forgotPasswordAction } from "@/features/auth/actions";
import { AuthCard } from "@/features/auth/components/auth-card";
import { getResetLinkSender } from "@/features/auth/reset-sender";

export const metadata = { title: "Reset password" };
export const instant = false;

async function ForgotPasswordContent() {
    // Decided per request, not at build time.
    await connection();

    if (!getResetLinkSender()) {
        return (
            <p className="text-center text-sm text-muted-foreground">
                Ask an administrator for a password reset link.
            </p>
        );
    }

    return (
        <ActionForm
            action={forgotPasswordAction}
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

export default function ForgotPasswordPage() {
    return (
        <AuthCard
            title="Forgot your password?"
            description="Get a link to choose a new one."
        >
            <Suspense>
                <ForgotPasswordContent />
            </Suspense>
            <p className="text-center text-sm">
                <Link href="/login" className="underline underline-offset-4">
                    Back to sign in
                </Link>
            </p>
        </AuthCard>
    );
}
