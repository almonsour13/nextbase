/** Deprecated: use GET /api/v1/admin/accounts. */
import { listAccounts } from "@/features/admin/accounts/server/account.service";
import { apiSuccess } from "@/server/infrastructure/http/responses";
import { withApiHandler } from "@/server/infrastructure/http/handlers";

/** GET /api/admin/users?q=&status=&page= (admin session required). */
export const GET = withApiHandler(async (request) => {
    const filters = Object.fromEntries(new URL(request.url).searchParams);
    const { accounts, page, total, totalPages } = await listAccounts(
        "USER",
        filters,
    );
    return apiSuccess(accounts, { meta: { page, total, totalPages } });
});
