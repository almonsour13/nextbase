"use client";

import { useMutation } from "@tanstack/react-query";

import { authApi } from "@/features/auth/api/auth.api";
import { toFormResult } from "@/shared/lib/api-client";

type Values = Record<string, unknown>;
type Request = (input: Values) => Promise<unknown>;

/** `gcTime: 0` keeps submitted passwords out of the mutation cache. */
function useAuthMutation(request: Request) {
    const { mutateAsync } = useMutation({
        mutationFn: request,
        gcTime: 0,
    });
    return mutateAsync;
}

/*
 * Session changes use a full page load, so nothing rendered for the previous
 * session survives in the client router cache.
 */
const submit = (send: Request, destination: string) => (values: Values) =>
    toFormResult(async () => {
        await send(values);
        window.location.assign(destination);
    });

export function useAuthActions() {
    const login = useAuthMutation(authApi.login);
    const register = useAuthMutation(authApi.register);
    const resetPassword = useAuthMutation(authApi.resetPassword);
    const changePassword = useAuthMutation(authApi.changePassword);
    const forgotPassword = useAuthMutation(authApi.forgotPassword);

    return {
        login: submit(login, "/dashboard"),
        register: submit(register, "/login?registered=1"),
        resetPassword: submit(resetPassword, "/login?reset=1"),
        changePassword: submit(changePassword, "/login?changed=1"),
        forgotPassword: (values: Values) =>
            toFormResult(async () => {
                await forgotPassword(values);
                return {
                    ok: true,
                    message:
                        "If an active account uses that email, a reset link is on its way.",
                };
            }),
    };
}
