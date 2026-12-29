import { Card } from "@/shared/components/ui/card";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { ChangePasswordForm } from "@/features/auth";
import { ProfileForm } from "@/features/profile/components/profile-form";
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
        </div>
    );
}
