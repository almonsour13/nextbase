import { z } from "zod";

import { createPermission } from "@/server/infrastructure/authorization/management";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

const schema = z.object({
    name: z.string().trim().min(2).max(80),
    key: z.string().trim().min(2).max(120).regex(/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/),
    category: z.string().trim().min(2).max(60),
    description: z.string().trim().max(240).optional(),
});

export const GET = withApiHandler(async () => {
    await requireAdmin();
    const permissions = await prisma.permission.findMany({
        orderBy: [{ category: "asc" }, { name: "asc" }],
    });
    return apiSuccess(permissions);
});

export const POST = withApiHandler(async (request) => {
    const permission = await createPermission(await validateJson(request, schema));
    return apiSuccess(permission, { status: 201 });
});
