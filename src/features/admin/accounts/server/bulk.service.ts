import "server-only";

import { bulkAccountSchema } from "@/features/admin/accounts/schemas/bulk.schema";
import { setAccountStatus } from "@/features/admin/accounts/server/account.service";
import { assignRoleToUser } from "@/features/admin/roles/server/role.service";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";

/*
 * Each account goes through the single-account service, so self-protection and
 * audit records apply. One refusal does not stop the others.
 */
export async function bulkUpdateAccounts(input: unknown) {
    await requireAdmin();
    const data = bulkAccountSchema.parse(input);
    let updated = 0;
    const failures: string[] = [];

    for (const id of new Set(data.ids)) {
        try {
            if (data.action === "assignRole")
                await assignRoleToUser(id, data.roleId);
            else
                await setAccountStatus(
                    id,
                    data.action === "activate" ? "ACTIVE" : "INACTIVE",
                );
            updated++;
        } catch (error) {
            if (!(error instanceof AppError)) throw error;
            failures.push(error.message);
        }
    }
    return { updated, failed: failures.length, reason: failures[0] };
}
