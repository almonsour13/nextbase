import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { getResetLinkSender } from "@/features/auth/server/reset-sender";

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

    return <ForgotPasswordForm />;
}

export function ForgotPasswordPage() {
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
