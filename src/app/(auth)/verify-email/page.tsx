import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";

import { AuthCard } from "@/features/auth/components/auth-card";
import { EmailVerificationButton } from "@/features/auth/components/email-verification-button";

export const instant = false;
export const metadata: Metadata = {
    title: "Verify email",
    referrer: "no-referrer",
};

export default async function VerifyEmailPage({
    searchParams,
}: PageProps<"/verify-email">) {
    const { token } = await searchParams;

    return (
        <AuthCard
            title="Verify your email"
            description="Confirm that this address is yours."
        >
            {typeof token === "string" ? (
                <EmailVerificationButton
                    path="/api/v1/auth/verify-email"
                    body={{ token }}
                    label="Verify email"
                    success="Your email is verified."
                />
            ) : (
                <p className="text-sm">This link is incomplete.</p>
            )}
            <Link
                href="/"
                className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "w-full",
                })}
            >
                Continue to the app
            </Link>
        </AuthCard>
    );
}
