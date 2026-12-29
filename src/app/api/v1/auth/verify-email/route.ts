import { z } from "zod";

import { verifyEmail } from "@/features/auth/server/verification.service";
import { withApiHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withApiHandler(async (request) => {
    const body = await readJsonObject(request);
    await verifyEmail(z.string().min(1).max(200).parse(body.token));
    return apiSuccess(null);
});
