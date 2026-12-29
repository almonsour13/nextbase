import type { Metadata } from "next";

import { ChangePasswordForm } from "@/features/auth";
import { signOutAction } from "@/features/auth/actions";
import { AuthCard } from "@/features/auth/components/auth-card";
import { requireUserPage } from "@/server/infrastructure/authorization/guards";
import { Button } from "@/shared/components/ui/button";

export const instant = false;
export const metadata: Metadata = { title: "Change your password" };

export default async function ChangePasswordPage() {
    await requireUserPage();

    return (
        <AuthCard
            title="Choose your own password"
            description="Your current password was set by an administrator."
        >
            <ChangePasswordForm />
            <form action={signOutAction}>
                <Button type="submit" variant="ghost" className="w-full">
                    Sign out
                </Button>
            </form>
        </AuthCard>
    );
}
