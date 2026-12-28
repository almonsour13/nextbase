import { notFound, redirect } from "next/navigation";

import { Field } from "@/shared/components/action-form";
import { Notice } from "@/shared/components/notice";
import { PageHeader } from "@/shared/components/page-header";
import { SectionHeading } from "@/shared/components/section-heading";
import { StatusBadge } from "@/shared/components/status-badge";
import {
    accountListPath,
    accountPath,
} from "@/features/admin/accounts/account-paths";
import { AccountAccessSection } from "@/features/admin/accounts/components/account-access-section";
import { AccountRolesSection } from "@/features/admin/accounts/components/account-roles-section";
import {
    EditAccountForm,
    ResetLinkForm,
} from "@/features/admin/accounts/components/account-actions";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { getAccount } from "@/features/admin/accounts/server/account.service";
import { formatDate } from "@/shared/lib/format";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

const card = "space-y-4 rounded-lg border bg-card p-5 sm:p-6";

type AccountDetailProps = {
    role: AccountRole;
    id: string;
    notice?: string | string[];
};

export async function AccountDetailPage({
    role,
    id,
    notice,
}: AccountDetailProps) {
    const actor = await requireAdminPage();
    const account = await getAccount(id);
    if (!account) notFound();
    if (account.accountRole !== role) redirect(accountPath(account));

    const isSelf = actor.id === account.id;

    return (
        <div className="space-y-6">
            <PageHeader
                back={{
                    href: accountListPath(role),
                    label: `Back to ${role === "ADMIN" ? "administrators" : "users"}`,
                }}
                title={account.name || "Unnamed account"}
                description={account.email ?? undefined}
                actions={<StatusBadge status={account.status} />}
            />
            <Notice value={notice} />

            <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
                <div>
                    <dt className="text-muted-foreground">Registered</dt>
                    <dd>{formatDate(account.createdAt)}</dd>
                </div>
                <div>
                    <dt className="text-muted-foreground">Last sign-in</dt>
                    <dd>{formatDate(account.lastLoginAt)}</dd>
                </div>
                <div>
                    <dt className="text-muted-foreground">Account type</dt>
                    <dd>{role === "ADMIN" ? "Administrator" : "User"}</dd>
                </div>
            </dl>

            <div className="grid items-start gap-6 xl:grid-cols-2">
                <section className={card}>
                    <SectionHeading title="Details" />
                    <EditAccountForm
                        accountId={account.id}
                        submitLabel="Save changes"
                    >
                        <Field
                            label="Name"
                            name="name"
                            defaultValue={account.name ?? ""}
                            required
                            minLength={2}
                            maxLength={80}
                        />
                        <Field
                            label="Email"
                            name="email"
                            type="email"
                            defaultValue={account.email ?? ""}
                            required
                            maxLength={254}
                        />
                    </EditAccountForm>
                </section>

                <section className={card}>
                    <SectionHeading
                        title="Password"
                        description="Create a link that lets this person choose a new password. It works once, for one hour."
                    />
                    <ResetLinkForm
                        accountId={account.id}
                        submitLabel="Create reset link"
                        pendingLabel="Creating..."
                    />
                </section>

                <AccountAccessSection account={account} isSelf={isSelf} />

                <AccountRolesSection account={account} />
            </div>
        </div>
    );
}
