"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn, signOut } from "@/server/infrastructure/auth/auth";

/*
 * Plain `<form action>` redirects stay Server Actions so they work without
 * JavaScript. Every other operation is a REST endpoint under /api/v1/auth.
 */
export async function googleSignInAction() {
    try {
        await signIn("google", { redirectTo: "/dashboard" });
    } catch (error) {
        if (error instanceof AuthError) {
            redirect("/login?error=OAuthSignin");
        }
        throw error;
    }
}

export async function signOutAction() {
    await signOut({ redirectTo: "/login" });
}
