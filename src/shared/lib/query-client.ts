import { isServer, QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiError, redirectIfSignedOut } from "@/shared/lib/api-client";

export function makeQueryClient() {
    return new QueryClient({
        queryCache: new QueryCache({ onError: redirectIfSignedOut }),
        defaultOptions: {
            // Offline writes fail right away instead of waiting to resume.
            mutations: { networkMode: "always" },
            queries: {
                staleTime: 60_000,
                // Client errors (401, 403, validation) will not fix themselves.
                retry: (failures, error) =>
                    !(error instanceof ApiError && error.status < 500) &&
                    failures < 2,
            },
        },
    });
}

let browserClient: QueryClient | undefined;

/** A new client for every server render, one stable client in the browser. */
export function getQueryClient() {
    if (isServer) return makeQueryClient();
    return (browserClient ??= makeQueryClient());
}
