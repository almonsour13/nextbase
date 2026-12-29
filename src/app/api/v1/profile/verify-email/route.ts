import { requestEmailVerification } from "@/features/auth/server/verification.service";
import { withUserHandler } from "@/server/infrastructure/http/handlers";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withUserHandler(async () => {
    await requestEmailVerification();
    return apiSuccess(null);
});
