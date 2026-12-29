import {
    getCurrentAccess,
    requireAdminPage,
} from "@/server/infrastructure/authorization/guards";
import { can } from "@/shared/lib/permissions";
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

    const actor = await requireAdminPage();
    const access = await getCurrentAccess();
    const editable =
        can(access, "roles.view", "roles.assign") &&
        (actor.id !== account.id || access.superAdmin);
    if (!editable)
        return (
            <section className="space-y-2 rounded-xl border bg-card p-4">
                <SectionHeading title="Roles" />
                <p className="text-sm text-muted-foreground">
                    {account.roles.map(({ role }) => role.name).join(", ") || "No roles"}
                </p>
            </section>
        );

    const roles = await listRoleOptions();
    if (roles.length === 0) return null;

    const assigned = new Set(account.roles.map((entry) => entry.role.id));
    const allowed = new Set(roles.filter((item) => item.assignable).map((item) => item.id));
    const unassigned = roles.filter(
        (item) => item.assignable && !assigned.has(item.id),
    );
    const name = account.name || account.email || "this account";

    return (
        <section className="space-y-4 rounded-xl border bg-card p-4">
            <SectionHeading
                title="Roles"
                description="Set what an administrator can do. A role alone does not make someone an administrator."
            />
            <div className="flex flex-wrap gap-2">
                {account.roles.filter(({ role }) => allowed.has(role.id)).map(({ role: item }) => (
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
