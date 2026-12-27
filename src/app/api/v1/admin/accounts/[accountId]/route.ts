import { z } from "zod";

import {
    deleteAccount,
    getAccount,
    setAccountRole,
    setAccountStatus,
    updateAccount,
} from "@/features/admin/accounts/service";
import { accountIdSchema, accountRoleSchema, accountStatusSchema } from "@/features/admin/accounts/schemas";
import { AppError } from "@/server/infrastructure/http/errors";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

const idSchema = accountIdSchema;

export const GET = withApiHandler(async (_request, context) => {
    const { accountId } = await context.params;
    const account = await getAccount(idSchema.parse(accountId));
    if (!account) throw new AppError("Account not found.", "NOT_FOUND", 404);
    return apiSuccess(account);
});

export const PATCH = withApiHandler(async (request, context) => {
    const { accountId } = await context.params;
    const id = idSchema.parse(accountId);
    const body = await validateJson(request, z.object({
        name: z.string().trim().min(2).max(80).optional(),
        email: z.string().trim().email().max(254).optional(),
        status: accountStatusSchema.optional(),
        accountRole: accountRoleSchema.optional(),
    }).refine((value) => Object.keys(value).length > 0, "Provide at least one field to update."));
    if (body.name !== undefined || body.email !== undefined) {
        if (body.name === undefined || body.email === undefined) {
            throw new AppError("Name and email must be provided together.", "VALIDATION_ERROR", 400);
        }
        await updateAccount(id, { name: body.name, email: body.email });
    }
    if (body.status) await setAccountStatus(id, body.status);
    if (body.accountRole) await setAccountRole(id, body.accountRole);
    const account = await getAccount(id);
    if (!account) throw new AppError("Account not found.", "NOT_FOUND", 404);
    return apiSuccess(account);
});

export const DELETE = withApiHandler(async (_request, context) => {
    const { accountId } = await context.params;
    const id = idSchema.parse(accountId);
    await deleteAccount(id);
    return apiSuccess({ id, deleted: true });
});
