import { apiRequest } from "@/shared/lib/api-client";

export const profileApi = {
    update: (input: { name: string }) =>
        apiRequest("PATCH", "/api/v1/profile", input),
};
