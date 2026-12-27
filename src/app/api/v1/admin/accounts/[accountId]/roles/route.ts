import { accountIdSchema } from "@/features/admin/accounts/schemas/account.schema";
import {
    assignRoleToUser,
    removeRoleFromUser,
} from "@/features/admin/roles/server/role.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";
import { idSchema } from "@/shared/lib/validation";

type Params = { accountId: string };

async function readAssignment(request: Request, params: Promise<Params>) {
    const accountId = accountIdSchema.parse((await params).accountId);
    const body = await readJsonObject(request);
    return { accountId, roleId: idSchema.parse(body.roleId) };
}

export const POST = withAdminHandler<Params>(async (request, { params }) => {
    const { accountId, roleId } = await readAssignment(request, params);
    await assignRoleToUser(accountId, roleId);
    return apiSuccess({ accountId, roleId, assigned: true }, { status: 201 });
});

export const DELETE = withAdminHandler<Params>(async (request, { params }) => {
    const { accountId, roleId } = await readAssignment(request, params);
    await removeRoleFromUser(accountId, roleId);
    return apiSuccess({ accountId, roleId, removed: true });
});
