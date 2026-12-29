import { signOutEverywhere } from "@/features/profile/server/session.service";
import { withUserHandler } from "@/server/infrastructure/http/handlers";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const POST = withUserHandler(async () => {
    await signOutEverywhere();
    return apiSuccess(null);
});
