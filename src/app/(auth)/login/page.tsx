import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in | Nextbase",
  description: "Sign in to your account.",
};

// The login page checks the current request's session before rendering.
export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ registered?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <Link href="/" className="text-sm font-semibold tracking-tight">
            Nextbase
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in with your email and password to continue.
          </p>
        </div>

        {params.registered === "1" ? (
          <p className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
            Your account was created. You can sign in now.
          </p>
        ) : null}

        <LoginForm />
      </div>
    </main>
  );
}
