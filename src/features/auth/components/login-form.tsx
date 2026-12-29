"use client";

import Link from "next/link";

import { loginSchema } from "@/shared/lib/validation";
import { ActionForm, Field } from "@/shared/components/action-form";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { useAuthActions } from "@/features/auth/hooks/use-auth";

export function LoginForm({
    googleEnabled = false,
}: {
    googleEnabled?: boolean;
}) {
    const { login } = useAuthActions();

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
                schema={loginSchema}
                action={login}
                submitLabel="Sign in"
                pendingLabel="Signing in..."
                submitClassName="w-full"
            >
                <Field
                    label="Email address"
                    name="email"
                    autoFocus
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
                        className="text-link underline underline-offset-4"
                    >
                        Forgot password?
                    </Link>
                </p>
            </ActionForm>

            <p className="text-center text-sm text-muted-foreground">
                New to the application?{" "}
                <Link
                    href="/register"
                    className="font-medium text-link underline underline-offset-4"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}
