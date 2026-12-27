import { accountIdSchema } from "@/features/admin/accounts/schemas";
import { createAccountResetLink } from "@/features/admin/accounts/service";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";

export const POST = withApiHandler(async (_request, context) => {
    const { accountId } = await context.params;
    const link = await createAccountResetLink(accountIdSchema.parse(accountId));
    return apiSuccess({ link });
});
