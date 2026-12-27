import { z } from "zod";

import { deletePermission, updatePermission } from "@/server/infrastructure/authorization/management";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { prisma } from "@/server/infrastructure/prisma/client";
import { validateJson } from "@/server/infrastructure/http/validation";

const idSchema = z.string().cuid();
const schema = z.object({
    name: z.string().trim().min(2).max(80),
    category: z.string().trim().min(2).max(60),
    description: z.string().trim().max(240).optional(),
});

export const GET = withApiHandler(async (_request, context) => {
    await requireAdmin();
    const { permissionId } = await context.params;
    const permission = await prisma.permission.findUnique({ where: { id: idSchema.parse(permissionId) } });
    if (!permission) throw new AppError("Permission not found.", "NOT_FOUND", 404);
    return apiSuccess(permission);
});

export const PUT = withApiHandler(async (request, context) => {
    const { permissionId } = await context.params;
    const id = idSchema.parse(permissionId);
    const permission = await updatePermission(id, await validateJson(request, schema));
    return apiSuccess(permission);
});

export const DELETE = withApiHandler(async (_request, context) => {
    const { permissionId } = await context.params;
    const id = idSchema.parse(permissionId);
    await deletePermission(id);
    return apiSuccess({ id, deleted: true });
});
