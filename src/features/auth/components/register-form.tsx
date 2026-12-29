"use client";

import Link from "next/link";

import { registerSchema } from "@/features/auth/schemas/auth.schema";
import { ActionForm, Field } from "@/shared/components/action-form";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { useAuthActions } from "@/features/auth/hooks/use-auth";

export function RegisterForm({
    googleEnabled = false,
}: {
    googleEnabled?: boolean;
}) {
    const { register } = useAuthActions();

    return (
        <div className="space-y-5">
            {googleEnabled ? (
                <>
                    <GoogleSignInButton />
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                                Or create with email
                            </span>
                        </div>
                    </div>
                </>
            ) : null}

            <ActionForm
                schema={registerSchema}
                action={register}
                submitLabel="Create account"
                pendingLabel="Creating account..."
                submitClassName="w-full"
            >
                <Field
                    label="Full name"
                    name="name"
                    autoFocus
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                />
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="name@example.com"
                />
                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                    hint="At least 8 characters."
                />
                <Field
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                />
            </ActionForm>

            <p className="text-center text-sm text-muted-foreground">
                Already registered?{" "}
                <Link
                    href="/login"
                    className="font-medium text-link underline underline-offset-4"
                >
                    Sign in
                </Link>
            </p>
        </div>
    );
}
