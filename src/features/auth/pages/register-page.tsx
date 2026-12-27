import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/server/infrastructure/auth/auth";
import { AuthCard } from "@/features/auth/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";

async function RegisterContent() {
    // Auth.js uses random values, so wait for a real request first.
    await connection();
    const session = await auth();

    if (session?.user) {
        redirect("/dashboard");
    }

    const googleEnabled = Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    );

    return <RegisterForm googleEnabled={googleEnabled} />;
}

function RegisterContentFallback() {
    return (
        <div aria-label="Loading registration form" className="space-y-5">
            <div className="h-10 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-md bg-muted" />
        </div>
    );
}

export function RegisterPage() {
    return (
        <AuthCard
            title="Create your account"
            description="Set up an account to get started."
        >
            <Suspense fallback={<RegisterContentFallback />}>
                <RegisterContent />
            </Suspense>
        </AuthCard>
    );
}
