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
export async function AccountRolesSection({
    account,
}: AccountRolesSectionProps) {
    if (account.roles.some(({ role }) => role.key === "super_admin"))
        return (
            <section className="space-y-4 rounded-xl border bg-card p-4">
                <SectionHeading
                    title="Role: Super Admin"
                    description="Unrestricted access. This role is permanent and cannot be changed."
                />
            </section>
        );

    const roles = await listRoleOptions();
    if (roles.length === 0) return null;

    const assigned = new Set(account.roles.map((entry) => entry.role.id));
    const unassigned = roles.filter((item) => !assigned.has(item.id));
    const name = account.name || account.email || "this account";

    return (
        <section className="space-y-4 rounded-xl border bg-card p-4">
            <SectionHeading
                title="Roles"
                description="Set what an administrator can do. A role alone does not make someone an administrator."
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
