import {
    deleteRole,
    getRoleDetail,
    updateRole,
} from "@/features/admin/roles/server/role.service";
import { NotFoundError } from "@/server/infrastructure/http/errors";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";
import { idSchema } from "@/shared/lib/validation";

type Params = { roleId: string };

export const GET = withAdminHandler<Params>(async (_request, { params }) => {
    const role = await getRoleDetail(idSchema.parse((await params).roleId));
    if (!role) throw new NotFoundError("Role not found.");
    return apiSuccess(role);
});

export const PUT = withAdminHandler<Params>(async (request, { params }) => {
    const id = idSchema.parse((await params).roleId);
    await updateRole(id, await readJsonObject(request));
    return apiSuccess(await getRoleDetail(id));
});

export const DELETE = withAdminHandler<Params>(async (_request, { params }) => {
    const id = idSchema.parse((await params).roleId);
    await deleteRole(id);
    return apiSuccess({ id, deleted: true });
});
