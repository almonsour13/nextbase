import { Card } from "@/shared/components/ui/card";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { ChangePasswordForm } from "@/features/auth";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { SignOutAllButton } from "@/features/profile/components/sign-out-all-button";
import { ThemeSelect } from "@/shared/components/theme-select";
import { EmailVerificationButton } from "@/features/auth/components/email-verification-button";
import { getEmailSender } from "@/server/infrastructure/email";
import { hasPassword } from "@/features/profile/server/profile.service";
import { requireUserPage } from "@/server/infrastructure/authorization/guards";

export async function MyAccount() {
    const user = await requireUserPage();
    const passwordSet = await hasPassword();

    return (
        <div className="max-w-[640px] space-y-6">
            <PageHeader
                title="My account"
                description={user.email ?? undefined}
            />
            {!user.emailVerified && getEmailSender() ? (
                <Card>
                    <SectionHeading
                        title="Verify your email"
                        description="Your address has not been confirmed yet."
                    />
                    <EmailVerificationButton
                        path="/api/v1/profile/verify-email"
                        label="Send verification email"
                        success="Check your inbox for the link."
                    />
                </Card>
            ) : null}
            <Card>
                <SectionHeading title="Profile" />
                <ProfileForm name={user.name ?? ""} />
            </Card>
            <Card>
                <SectionHeading
                    title="Password"
                    description={
                        passwordSet
                            ? "Changing it signs you out on every device."
                            : "This account signs in with Google and has no password."
                    }
                />
                {passwordSet ? <ChangePasswordForm /> : null}
            </Card>
            <Card>
                <SectionHeading
                    title="Appearance"
                    description="Saved on this device."
                />
                <ThemeSelect />
            </Card>
            <Card>
                <SectionHeading
                    title="Sessions"
                    description="Use this if you lose a device."
                />
                <SignOutAllButton />
            </Card>
        </div>
    );
}
