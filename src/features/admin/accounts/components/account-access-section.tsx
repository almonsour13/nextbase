import { RevokeSessionsButton } from "@/features/admin/accounts/components/revoke-sessions-button";
import {
    AccountRoleButton,
    AccountStatusButton,
    DeleteAccountButton,
} from "@/features/admin/accounts/components/account-actions";
import type { getAccount } from "@/features/admin/accounts/server/account.service";
import { SectionHeading } from "@/shared/components/section-heading";

type AccountAccessSectionProps = {
    account: NonNullable<Awaited<ReturnType<typeof getAccount>>>;
    /** Administrators cannot change their own access. */
    isSelf: boolean;
    /** Making or removing administrators needs admins.manage. */
    canChangeType: boolean;
};

/** Status, administrator access and deletion, each behind a confirmation. */
export function AccountAccessSection({
    account,
    isSelf,
    canChangeType,
}: AccountAccessSectionProps) {
    const name = account.name || account.email || "this account";

    return (
        <section className="space-y-4 rounded-xl border bg-card p-4">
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
                    <RevokeSessionsButton accountId={account.id} />
                    {account.status !== "ACTIVE" ? (
                        <AccountStatusButton
                            accountId={account.id}
                            status="ACTIVE"
                            label="Activate"
                            title="Activate account?"
                            description={`${name} will be able to sign in again.`}
                        />
                    ) : (
                        <AccountStatusButton
                            accountId={account.id}
                            status="INACTIVE"
                            label="Deactivate"
                            title="Deactivate account?"
                            description={`${name} will be signed out. You can reactivate the account later.`}
                        />
                    )}

                    {account.accountRole === "USER" && canChangeType ? (
                        <AccountRoleButton
                            accountId={account.id}
                            accountRole="ADMIN"
                            label="Make administrator"
                            title="Give administrator access?"
                            description={`${name} will get the Admin role: everyday user management.`}
                        />
                    ) : null}
                </div>
            )}
            {isSelf ? null : (
                <div className="space-y-2 rounded-lg border border-destructive/40 p-4">
                    <h3 className="text-sm font-semibold text-destructive">
                        Danger zone
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {account.status !== "SUSPENDED" ? (
                            <AccountStatusButton
                                accountId={account.id}
                                status="SUSPENDED"
                                label="Suspend"
                                destructive
                                title="Suspend account?"
                                description={`${name} will be signed out until an administrator reactivates the account.`}
                            />
                        ) : null}
                        {account.accountRole === "USER" ? (
                            <DeleteAccountButton
                                accountId={account.id}
                                label="Delete account"
                                destructive
                                title="Delete account permanently?"
                                description={`This removes ${name} and their linked data. It cannot be undone.`}
                            />
                        ) : canChangeType ? (
                            <AccountRoleButton
                                accountId={account.id}
                                accountRole="USER"
                                label="Remove administrator access"
                                destructive
                                title="Remove administrator access?"
                                description={`${name} will become a regular user.`}
                            />
                        ) : null}
                    </div>
                </div>
            )}
        </section>
    );
}
