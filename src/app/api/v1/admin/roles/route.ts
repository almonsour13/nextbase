import { z } from "zod";

import { createRole } from "@/server/infrastructure/authorization/management";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

const createSchema = z.object({
    name: z.string().trim().min(2).max(80),
    key: z.string().trim().min(2).max(120).regex(/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/),
    description: z.string().trim().max(240).optional(),
});

export const GET = withApiHandler(async () => {
    await requireAdmin();
    const roles = await prisma.role.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { users: true, permissions: true } } },
    });
    return apiSuccess(roles);
});

export const POST = withApiHandler(async (request) => {
    const role = await createRole(await validateJson(request, createSchema));
    return apiSuccess(role, { status: 201 });
});
