"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction } from "@/features/auth/actions";
import type { AuthActionState } from "@/features/auth/schemas";
import { AuthSubmitButton } from "@/features/auth/components/auth-submit-button";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";

const initialState: AuthActionState = {};

export function RegisterForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const [state, formAction] = useActionState(registerAction, initialState);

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
              <span className="bg-card px-2 text-muted-foreground">Or create with email</span>
            </div>
          </div>
        </>
      ) : null}

      <form action={formAction} className="space-y-5">
        {state.error ? (
          <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {state.error}
          </p>
        ) : null}

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">Full name</label>
          <input id="name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            placeholder="Your name" />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            placeholder="name@example.com" />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            placeholder="At least 8 characters" />
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            placeholder="Re-enter your password" />
        </div>

        <AuthSubmitButton label="Create account" pendingLabel="Creating account..." />
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
