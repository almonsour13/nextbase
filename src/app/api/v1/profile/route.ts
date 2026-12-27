import { z } from "zod";

import { requireUser } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";
import { apiSuccess } from "@/server/infrastructure/http/response";
import { withApiHandler } from "@/server/infrastructure/http/route-handler";
import { validateJson } from "@/server/infrastructure/http/validation";

const schema = z.object({ name: z.string().trim().min(2).max(80) });

export const GET = withApiHandler(async () => {
    const user = await requireUser();
    return apiSuccess({
        id: user.id,
        name: user.name,
        email: user.email,
        accountRole: user.accountRole,
        createdAt: user.createdAt,
    });
});

export const PATCH = withApiHandler(async (request) => {
    const user = await requireUser();
    const { name } = await validateJson(request, schema);
    const profile = await prisma.user.update({
        where: { id: user.id },
        data: { name },
        select: { id: true, name: true, email: true },
    });
    return apiSuccess(profile);
});
