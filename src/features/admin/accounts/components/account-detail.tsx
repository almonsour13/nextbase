import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ActionForm, Field } from "@/components/shared/action-form";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { inputClass } from "@/components/shared/input-class";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatusBadge } from "@/components/shared/status-badge";
import {
    createResetLinkAction,
    deleteAccountAction,
    setAccountRoleAction,
    setAccountStatusAction,
    updateAccountAction,
} from "@/features/admin/accounts/actions";
import { accountPath } from "@/features/admin/accounts/components/account-columns";
import type { AccountRole } from "@/features/admin/accounts/schemas";
import { getAccount } from "@/features/admin/accounts/service";
import {
    assignRoleAction,
    removeUserRoleAction,
} from "@/features/admin/roles/actions";
import { formatDate } from "@/lib/format";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

const card = "space-y-4 rounded-lg border bg-card p-5 sm:p-6";

type AccountDetailProps = {
    role: AccountRole;
    id: string;
    notice?: string | string[];
};

export async function AccountDetail({ role, id, notice }: AccountDetailProps) {
    const actor = await requireAdminPage();
    const account = await getAccount(id);
    if (!account) notFound();
    if (account.accountRole !== role) redirect(accountPath(account));

    const roles = await prisma.role.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true },
    });
    const assigned = new Set(account.roles.map((entry) => entry.role.id));
    const unassigned = roles.filter((item) => !assigned.has(item.id));
    const isSelf = actor.id === account.id;
    const name = account.name || account.email || "this account";

    return (
        <div className="space-y-6">
            <Link
                href={role === "ADMIN" ? "/admin/admins" : "/admin/users"}
                className="text-sm text-muted-foreground hover:underline"
            >
                Back to {role === "ADMIN" ? "administrators" : "users"}
            </Link>
            <PageHeader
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
                    <ActionForm
                        action={updateAccountAction}
                        submitLabel="Save changes"
                    >
                        <input type="hidden" name="id" value={account.id} />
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
                    </ActionForm>
                </section>

                <section className={card}>
                    <SectionHeading
                        title="Password"
                        description="Create a link that lets this person choose a new password. It works once, for one hour."
                    />
                    <ActionForm
                        action={createResetLinkAction}
                        submitLabel="Create reset link"
                        pendingLabel="Creating..."
                    >
                        <input type="hidden" name="id" value={account.id} />
                    </ActionForm>
                </section>

                <section className={card}>
                    <SectionHeading
                        title="Access"
                        description={
                            isSelf
                                ? "You cannot change your own access. Ask another administrator."
                                : "Inactive and suspended accounts are signed out and cannot sign in."
                        }
                    />
                    {isSelf ? null : (
                        <div className="flex flex-wrap gap-2">
                            {account.status !== "ACTIVE" ? (
                                <ConfirmAction
                                    action={setAccountStatusAction}
                                    fields={{ id, status: "ACTIVE" }}
                                    label="Activate"
                                    title="Activate account?"
                                    description={`${name} will be able to sign in again.`}
                                />
                            ) : (
                                <ConfirmAction
                                    action={setAccountStatusAction}
                                    fields={{ id, status: "INACTIVE" }}
                                    label="Deactivate"
                                    title="Deactivate account?"
                                    description={`${name} will be signed out. You can reactivate the account later.`}
                                />
                            )}
                            {account.status !== "SUSPENDED" ? (
                                <ConfirmAction
                                    action={setAccountStatusAction}
                                    fields={{ id, status: "SUSPENDED" }}
                                    label="Suspend"
                                    destructive
                                    title="Suspend account?"
                                    description={`${name} will be signed out until an administrator reactivates the account.`}
                                />
                            ) : null}
                            {role === "USER" ? (
                                <>
                                    <ConfirmAction
                                        action={setAccountRoleAction}
                                        fields={{ id, accountRole: "ADMIN" }}
                                        label="Make administrator"
                                        title="Give administrator access?"
                                        description={`${name} will be able to manage every account, including yours.`}
                                    />
                                    <ConfirmAction
                                        action={deleteAccountAction}
                                        fields={{ id }}
                                        label="Delete account"
                                        destructive
                                        title="Delete account permanently?"
                                        description={`This removes ${name} and their linked data. It cannot be undone.`}
                                    />
                                </>
                            ) : (
                                <ConfirmAction
                                    action={setAccountRoleAction}
                                    fields={{ id, accountRole: "USER" }}
                                    label="Remove administrator access"
                                    destructive
                                    title="Remove administrator access?"
                                    description={`${name} will become a regular user.`}
                                />
                            )}
                        </div>
                    )}
                </section>

                {roles.length > 0 ? (
                    <section className={card}>
                        <SectionHeading
                            title="Application roles"
                            description="Grant permissions used by your own features. These do not give administrator access."
                        />
                        <div className="flex flex-wrap gap-2">
                            {account.roles.map(({ role: item }) => (
                                <ConfirmAction
                                    key={item.id}
                                    action={removeUserRoleAction}
                                    fields={{ userId: id, roleId: item.id }}
                                    label={`Remove ${item.name}`}
                                    title={`Remove ${item.name}?`}
                                    description={`${name} will lose the permissions this role grants.`}
                                />
                            ))}
                        </div>
                        {unassigned.length > 0 ? (
                            <ActionForm
                                action={assignRoleAction}
                                submitLabel="Assign role"
                                resetOnSuccess
                            >
                                <input
                                    type="hidden"
                                    name="userId"
                                    value={account.id}
                                />
                                <select
                                    name="roleId"
                                    required
                                    defaultValue=""
                                    aria-label="Role"
                                    className={inputClass}
                                >
                                    <option value="" disabled>
                                        Select a role
                                    </option>
                                    {unassigned.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </ActionForm>
                        ) : null}
                    </section>
                ) : null}
            </div>
        </div>
    );
}
