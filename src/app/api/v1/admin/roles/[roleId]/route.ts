import { z } from "zod";

import { deleteRole, updateRole } from "@/server/infrastructure/authorization/management";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { prisma } from "@/server/infrastructure/prisma/client";
import { validateJson } from "@/server/infrastructure/http/validation";

const idSchema = z.string().cuid();
const updateSchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(240).optional(),
    permissionIds: z.array(z.string().cuid()).max(500),
});

export const GET = withApiHandler(async (_request, context) => {
    await requireAdmin();
    const { roleId } = await context.params;
    const role = await prisma.role.findUnique({
        where: { id: idSchema.parse(roleId) },
        include: { permissions: { include: { permission: true } } },
    });
    if (!role) throw new AppError("Role not found.", "NOT_FOUND", 404);
    return apiSuccess(role);
});

export const PUT = withApiHandler(async (request, context) => {
    const { roleId } = await context.params;
    const id = idSchema.parse(roleId);
    await updateRole(id, await validateJson(request, updateSchema));
    const role = await prisma.role.findUnique({
        where: { id },
        include: { permissions: { include: { permission: true } } },
    });
    return apiSuccess(role);
});

export const DELETE = withApiHandler(async (_request, context) => {
    const { roleId } = await context.params;
    const id = idSchema.parse(roleId);
    await deleteRole(id);
    return apiSuccess({ id, deleted: true });
});
