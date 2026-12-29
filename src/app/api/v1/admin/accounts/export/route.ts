import { accountRoleSchema } from "@/features/admin/accounts/schemas/account.schema";
import { exportAccounts } from "@/features/admin/accounts/server/account.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { toCsv } from "@/shared/lib/csv";

export const GET = withAdminHandler(async (request) => {
    const role = accountRoleSchema
        .catch("USER")
        .parse(new URL(request.url).searchParams.get("accountRole"));
    const accounts = await exportAccounts(role);
    const csv = toCsv([
        ["Name", "Email", "Status", "Registered", "Last sign-in"],
        ...accounts.map((account) => [
            account.name,
            account.email,
            account.status,
            account.createdAt.toISOString(),
            account.lastLoginAt?.toISOString(),
        ]),
    ]);
    return new Response(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${role.toLowerCase()}-accounts.csv"`,
            "Cache-Control": "no-store",
        },
    });
});
