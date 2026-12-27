import { getAccountOverview } from "@/features/admin/accounts/service";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";

export const GET = withApiHandler(async () => {
    return apiSuccess(await getAccountOverview());
});
