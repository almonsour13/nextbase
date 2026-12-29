import { bulkUpdateAccounts } from "@/features/admin/accounts/server/bulk.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withAdminHandler(async (request) =>
    apiSuccess(await bulkUpdateAccounts(await readJsonObject(request))),
);
