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

/** Heading on the left, its controls on the right. */
const row = "lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:space-y-0";

export async function MyAccount() {
    const user = await requireUserPage();
    const passwordSet = await hasPassword();

    return (
        <div className="mx-auto w-full max-w-[960px] space-y-6">
            <PageHeader
                title="My account"
                description={user.email ?? undefined}
            />
            {!user.emailVerified && getEmailSender() ? (
                <Card className={row}>
                    <SectionHeading
                        title="Verify your email"
                        description="Your address has not been confirmed yet."
                    />
                    <div className="min-w-0 space-y-4">
                        <EmailVerificationButton
                            path="/api/v1/profile/verify-email"
                            label="Send verification email"
                            success="Check your inbox for the link."
                        />
                    </div>
                </Card>
            ) : null}
            <Card className={row}>
                <SectionHeading title="Profile" />
                <div className="min-w-0 space-y-4">
                    <ProfileForm name={user.name ?? ""} />
                </div>
            </Card>
            <Card className={row}>
                <SectionHeading
                    title="Password"
                    description={
                        passwordSet
                            ? "Changing it signs you out on every device."
                            : "This account signs in with Google and has no password."
                    }
                />
                <div className="min-w-0 space-y-4">
                    {passwordSet ? <ChangePasswordForm /> : null}
                </div>
            </Card>
            <Card className={row}>
                <SectionHeading
                    title="Appearance"
                    description="Saved on this device."
                />
                <div className="min-w-0 space-y-4">
                    <ThemeSelect />
                </div>
            </Card>
            <Card className={row}>
                <SectionHeading
                    title="Sessions"
                    description="Use this if you lose a device."
                />
                <div className="min-w-0 space-y-4">
                    <SignOutAllButton />
                </div>
            </Card>
        </div>
    );
}
