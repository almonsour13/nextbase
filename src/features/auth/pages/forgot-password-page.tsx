import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";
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
            <div
                role="status"
                className="space-y-2 rounded-lg border bg-muted p-4 text-sm"
            >
                <p className="font-medium">
                    Email reset is not available, so no email will be sent.
                </p>
                <p>
                    Ask an administrator for a password reset link. It works
                    once, for one hour.
                </p>
            </div>
        );
    }

    return <ForgotPasswordForm />;
}

export function ForgotPasswordPage() {
    return (
        <AuthCard
            title="Forgot your password?"
            description="How to choose a new one."
        >
            <Suspense>
                <ForgotPasswordContent />
            </Suspense>
            <Link
                href="/login"
                className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "w-full",
                })}
            >
                Back to sign in
            </Link>
        </AuthCard>
    );
}
