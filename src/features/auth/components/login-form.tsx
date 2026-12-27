"use client";

import Link from "next/link";

import { ActionForm, Field } from "@/components/shared/action-form";
import { loginAction } from "@/features/auth/actions";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";

export function LoginForm({
    googleEnabled = false,
}: {
    googleEnabled?: boolean;
}) {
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
                                Or continue with email
                            </span>
                        </div>
                    </div>
                </>
            ) : null}

            <ActionForm
                action={loginAction}
                submitLabel="Sign in"
                pendingLabel="Signing in..."
                submitClassName="w-full"
            >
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
                    autoComplete="current-password"
                    required
                    maxLength={128}
                />
                <p className="text-right text-sm">
                    <Link
                        href="/forgot-password"
                        className="underline underline-offset-4"
                    >
                        Forgot password?
                    </Link>
                </p>
            </ActionForm>

            <p className="text-center text-sm text-muted-foreground">
                New to the application?{" "}
                <Link
                    href="/register"
                    className="font-medium text-foreground underline underline-offset-4"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}
