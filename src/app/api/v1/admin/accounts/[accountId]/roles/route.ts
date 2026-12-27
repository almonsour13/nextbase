import { z } from "zod";

import { assignRoleToUser, removeRoleFromUser } from "@/server/infrastructure/authorization/management";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

type Context = { params: Promise<{ accountId: string }> };
const schema = z.object({ roleId: z.string().cuid() });

export const POST = withApiHandler(async (request, context: Context) => {
    const { accountId } = await context.params;
    const { roleId } = await validateJson(request, schema);
    await assignRoleToUser(accountId, roleId);
    return apiSuccess({ accountId, roleId, assigned: true }, { status: 201 });
});

export const DELETE = withApiHandler(async (request, context: Context) => {
    const { accountId } = await context.params;
    const { roleId } = await validateJson(request, schema);
    await removeRoleFromUser(accountId, roleId);
    return apiSuccess({ accountId, roleId, removed: true });
});
