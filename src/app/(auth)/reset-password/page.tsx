import Link from "next/link";
import { Suspense } from "react";

import { ActionForm, Field } from "@/components/shared/action-form";
import { resetPasswordAction } from "@/features/auth/actions";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata = {
    title: "Choose a new password",
    referrer: "no-referrer" as const,
};
export const instant = false;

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

    return (
        <ActionForm
            action={resetPasswordAction}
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

export default function ResetPasswordPage({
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
                <Link href="/login" className="underline underline-offset-4">
                    Back to sign in
                </Link>
            </p>
        </AuthCard>
    );
}
