import {
    getProfile,
    updateProfile,
} from "@/features/profile/server/profile.service";
import { withUserHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const GET = withUserHandler(async () => apiSuccess(await getProfile()));

export const PATCH = withUserHandler(async (request) =>
    apiSuccess(await updateProfile(await readJsonObject(request))),
);
