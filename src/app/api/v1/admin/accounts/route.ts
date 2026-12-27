import { accountRoleSchema } from "@/features/admin/accounts/schemas/account.schema";
import {
    createAccount,
    listAccounts,
    PAGE_SIZE,
} from "@/features/admin/accounts/server/account.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

/** GET /api/v1/admin/accounts?accountRole=USER|ADMIN&q=&status=&page= */
export const GET = withAdminHandler(async (request) => {
    const filters = Object.fromEntries(new URL(request.url).searchParams);
    const { accounts, page, total, totalPages } = await listAccounts(
        accountRoleSchema.catch("USER").parse(filters.accountRole),
        filters,
    );
    return apiSuccess(accounts, {
        meta: { page, pageSize: PAGE_SIZE, total, totalPages },
    });
});

export const POST = withAdminHandler(async (request) =>
    apiSuccess(await createAccount(await readJsonObject(request)), {
        status: 201,
    }),
);
