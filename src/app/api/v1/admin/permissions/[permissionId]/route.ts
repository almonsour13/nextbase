import {
    deletePermission,
    getPermission,
    updatePermission,
} from "@/features/admin/permissions/server/permission.service";
import { NotFoundError } from "@/server/infrastructure/http/errors";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";
import { idSchema } from "@/shared/lib/validation";

type Params = { permissionId: string };

export const GET = withAdminHandler<Params>(async (_request, { params }) => {
    const permission = await getPermission(
        idSchema.parse((await params).permissionId),
    );
    if (!permission) throw new NotFoundError("Permission not found.");
    return apiSuccess(permission);
});

export const PUT = withAdminHandler<Params>(async (request, { params }) => {
    const id = idSchema.parse((await params).permissionId);
    return apiSuccess(
        await updatePermission(id, await readJsonObject(request)),
    );
});

export const DELETE = withAdminHandler<Params>(async (_request, { params }) => {
    const id = idSchema.parse((await params).permissionId);
    await deletePermission(id);
    return apiSuccess({ id, deleted: true });
});
