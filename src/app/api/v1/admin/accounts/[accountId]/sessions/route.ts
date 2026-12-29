import { accountIdSchema } from "@/features/admin/accounts/schemas/account.schema";
import { revokeAccountSessions } from "@/features/admin/accounts/server/account.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const DELETE = withAdminHandler<{ accountId: string }>(
    async (_request, { params }) => {
        await revokeAccountSessions(
            accountIdSchema.parse((await params).accountId),
        );
        return apiSuccess(null);
    },
);
