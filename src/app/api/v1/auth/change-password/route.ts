import { changePassword } from "@/features/auth/server/auth.service";
import { withUserHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withUserHandler(async (request) => {
    await changePassword(await readJsonObject(request));
    return apiSuccess(null);
});
