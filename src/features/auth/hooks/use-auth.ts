"use client";

import { authApi } from "@/features/auth/api/auth.api";
import { toFormResult } from "@/shared/lib/api-client";

/*
 * Session changes use a full page load, so nothing rendered for the previous
 * session survives in the client router cache.
 */
function submit(
    request: (input: Record<string, unknown>) => Promise<unknown>,
    destination: string,
) {
    return (data: FormData) =>
        toFormResult(async () => {
            await request(Object.fromEntries(data));
            window.location.assign(destination);
        });
}

const login = submit(authApi.login, "/dashboard");
const register = submit(authApi.register, "/login?registered=1");
const resetPassword = submit(authApi.resetPassword, "/login?reset=1");
const changePassword = submit(authApi.changePassword, "/login?changed=1");
const forgotPassword = (data: FormData) =>
    toFormResult(async () => {
        await authApi.forgotPassword(Object.fromEntries(data));
        return {
            ok: true,
            message:
                "If an active account uses that email, a reset link is on its way.",
        };
    });

export function useAuthActions() {
    return {
        login,
        register,
        forgotPassword,
        resetPassword,
        changePassword,
    };
}
