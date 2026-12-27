import { completePasswordReset } from "@/features/auth/server/auth.service";
import { withApiHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withApiHandler(async (request) => {
    await completePasswordReset(await readJsonObject(request), request.headers);
    return apiSuccess(null);
});
