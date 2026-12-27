import { apiRequest } from "@/shared/lib/api-client";

const base = "/api/v1/auth";
type Input = Record<string, unknown>;

export const authApi = {
    login: (input: Input) => apiRequest("POST", `${base}/login`, input),
    register: (input: Input) => apiRequest("POST", `${base}/register`, input),
    forgotPassword: (input: Input) =>
        apiRequest("POST", `${base}/forgot-password`, input),
    resetPassword: (input: Input) =>
        apiRequest("POST", `${base}/reset-password`, input),
    changePassword: (input: Input) =>
        apiRequest("POST", `${base}/change-password`, input),
};
