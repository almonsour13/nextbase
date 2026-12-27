import { accountIdSchema } from "@/features/admin/accounts/schemas/account.schema";
import { createAccountResetLink } from "@/features/admin/accounts/server/account.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withAdminHandler<{ accountId: string }>(
    async (_request, { params }) => {
        const id = accountIdSchema.parse((await params).accountId);
        return apiSuccess({ link: await createAccountResetLink(id) });
    },
);
