import { z } from "zod";

import { createAccount, listAccounts } from "@/features/admin/accounts/service";
import { accountRoleSchema } from "@/features/admin/accounts/schemas";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

const querySchema = z.object({
    accountRole: accountRoleSchema.catch("USER"),
});

export const GET = withApiHandler(async (request) => {
    const { accountRole } = querySchema.parse(
        Object.fromEntries(new URL(request.url).searchParams),
    );
    const result = await listAccounts(accountRole, Object.fromEntries(new URL(request.url).searchParams));
    return apiSuccess(result.accounts, {
        meta: { page: result.page, pageSize: 20, total: result.total, totalPages: result.totalPages },
    });
});

export const POST = withApiHandler(async (request) => {
    const account = await createAccount(
        await validateJson(request, z.object({
            name: z.string().trim().min(2).max(80),
            email: z.string().trim().email().max(254),
            password: z.string().min(8).max(128),
            accountRole: accountRoleSchema,
        })),
    );
    return apiSuccess(account, { status: 201 });
});
