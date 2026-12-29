import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

async function ResetPasswordContent({
    searchParams,
}: Pick<PageProps<"/reset-password">, "searchParams">) {
    const { token } = await searchParams;

    if (typeof token !== "string") {
        return (
            <p
                role="alert"
                className="text-center text-sm text-muted-foreground"
            >
                This reset link is incomplete. Request a new one.
            </p>
        );
    }

    return <ResetPasswordForm token={token} />;
}

export function ResetPasswordPage({
    searchParams,
}: PageProps<"/reset-password">) {
    return (
        <AuthCard
            title="Choose a new password"
            description="The link works once and expires after an hour."
        >
            <Suspense>
                <ResetPasswordContent searchParams={searchParams} />
            </Suspense>
            <p className="text-center text-sm">
                <Link
                    href="/login"
                    className="text-link underline underline-offset-4"
                >
                    Back to sign in
                </Link>
            </p>
        </AuthCard>
    );
}
