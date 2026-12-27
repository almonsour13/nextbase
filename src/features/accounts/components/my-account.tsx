import { ActionForm, Field } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { updateProfileAction } from "@/features/accounts/profile-actions";
import { changePasswordAction } from "@/features/auth/actions";
import { requireUserPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

const card = "space-y-4 rounded-lg border bg-card p-5 sm:p-6";

export async function MyAccount() {
    const user = await requireUserPage();
    const { passwordHash } = await prisma.user.findUniqueOrThrow({
        where: { id: user.id },
        select: { passwordHash: true },
    });

    return (
        <div className="max-w-xl space-y-6">
            <PageHeader
                title="My account"
                description={user.email ?? undefined}
            />
            <section className={card}>
                <SectionHeading title="Profile" />
                <ActionForm
                    action={updateProfileAction}
                    submitLabel="Save profile"
                >
                    <Field
                        label="Name"
                        name="name"
                        defaultValue={user.name ?? ""}
                        required
                        minLength={2}
                        maxLength={80}
                        autoComplete="name"
                    />
                </ActionForm>
            </section>
            <section className={card}>
                <SectionHeading
                    title="Password"
                    description={
                        passwordHash
                            ? "Changing it signs you out on every device."
                            : "This account signs in with Google and has no password."
                    }
                />
                {passwordHash ? (
                    <ActionForm
                        action={changePasswordAction}
                        submitLabel="Change password"
                    >
                        <Field
                            label="Current password"
                            name="currentPassword"
                            type="password"
                            required
                            autoComplete="current-password"
                        />
                        <Field
                            label="New password"
                            name="password"
                            type="password"
                            required
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                        />
                        <Field
                            label="Confirm new password"
                            name="confirmPassword"
                            type="password"
                            required
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                        />
                    </ActionForm>
                ) : null}
            </section>
        </div>
    );
}
