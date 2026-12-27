import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
    title: "Sign in",
    description: "Sign in to your account.",
};

// The login page checks the current request's session before rendering.
export const instant = false;

type LoginPageProps = {
    searchParams: Promise<{
        registered?: string;
        reset?: string;
        changed?: string;
        error?: string;
    }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
    // Auth.js uses random values, so wait for a real request first.
    await connection();
    const session = await auth();

    if (session?.user) {
        redirect("/dashboard");
    }

    const params = await searchParams;
    const googleEnabled = Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    );

    return (
        <>
            {params.registered || params.reset || params.changed ? (
                <p
                    role="status"
                    className="rounded-md border border-border bg-muted px-3 py-2 text-sm"
                >
                    {params.registered
                        ? "Your account was created."
                        : "Your password was changed."}{" "}
                    You can sign in now.
                </p>
            ) : null}
            {params.error ? (
                <p
                    role="alert"
                    className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                    Google sign-in did not complete. Use the method you
                    registered with, or contact an administrator.
                </p>
            ) : null}

            <LoginForm googleEnabled={googleEnabled} />
        </>
    );
}

function LoginContentFallback() {
    return (
        <div aria-label="Loading sign-in form" className="space-y-5">
            <div className="h-10 animate-pulse rounded-md bg-muted" />
            <div className="h-4 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-md bg-muted" />
        </div>
    );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
    return (
        <AuthCard title="Welcome back" description="Sign in to continue.">
            <Suspense fallback={<LoginContentFallback />}>
                <LoginContent searchParams={searchParams} />
            </Suspense>
        </AuthCard>
    );
}
