import { getAccountOverview } from "@/features/admin/accounts/server/account.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const GET = withAdminHandler(async () =>
    apiSuccess(await getAccountOverview()),
);
