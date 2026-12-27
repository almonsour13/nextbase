import { listAccounts } from "@/features/admin/accounts/service";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";

/** GET /api/admin/users?q=&status=&page= (admin session required). */
export const GET = withApiHandler(async (request) => {
    const filters = Object.fromEntries(new URL(request.url).searchParams);
    const { accounts, page, total, totalPages } = await listAccounts(
        "USER",
        filters,
    );
    return apiSuccess(accounts, { meta: { page, total, totalPages } });
});
