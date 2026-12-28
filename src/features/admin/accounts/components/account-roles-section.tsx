import type { getAccount } from "@/features/admin/accounts/server/account.service";
import {
    AssignRoleForm,
    listRoleOptions,
    RemoveUserRoleButton,
} from "@/features/admin/roles";
import { SelectField } from "@/shared/components/action-form";
import { SectionHeading } from "@/shared/components/section-heading";

type AccountRolesSectionProps = {
    account: NonNullable<Awaited<ReturnType<typeof getAccount>>>;
};

/** Application roles assigned to one account. Hidden when none exist. */
export async function AccountRolesSection({ account }: AccountRolesSectionProps) {
    const roles = await listRoleOptions();
    if (roles.length === 0) return null;

    const assigned = new Set(account.roles.map((entry) => entry.role.id));
    const unassigned = roles.filter((item) => !assigned.has(item.id));
    const name = account.name || account.email || "this account";

    return (
        <section className="space-y-4 rounded-lg border bg-card p-5 sm:p-6">
            <SectionHeading
                title="Application roles"
                description="Grant permissions used by your own features. These do not give administrator access."
            />
            <div className="flex flex-wrap gap-2">
                {account.roles.map(({ role: item }) => (
                    <RemoveUserRoleButton
                        key={item.id}
                        userId={account.id}
                        roleId={item.id}
                        roleName={item.name}
                        accountName={name}
                    />
                ))}
            </div>
            {unassigned.length > 0 ? (
                <AssignRoleForm
                    userId={account.id}
                    submitLabel="Assign role"
                    resetOnSuccess
                >
                    <SelectField
                        name="roleId"
                        required
                        defaultValue=""
                        aria-label="Role"
                    >
                        <option value="" disabled>
                            Select a role
                        </option>
                        {unassigned.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </SelectField>
                </AssignRoleForm>
            ) : null}
        </section>
    );
}
