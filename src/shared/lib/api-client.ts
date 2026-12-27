import type { ActionState } from "@/shared/lib/action-state";
import type { ApiFailure, ApiSuccess } from "@/shared/types/api";

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly status: number,
        public readonly details?: unknown,
        public readonly requestId?: string,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function send<T>(path: string, init: RequestInit) {
    const response = await fetch(path, init);
    const payload = (await response.json().catch(() => null)) as
        ApiSuccess<T> | ApiFailure | null;

    if (payload?.success) return payload;

    throw new ApiError(
        payload?.error.message ?? "Something went wrong. Try again.",
        payload?.error.code ?? "UNKNOWN",
        response.status,
        payload?.error.details,
        payload?.requestId,
    );
}

/** Reads for queries. Keeps `meta`, which carries pagination totals. */
export async function apiGet<T>(path: string, signal?: AbortSignal) {
    const { data, meta } = await send<T>(path, { method: "GET", signal });
    return { data, meta };
}

/** Writes for feature API modules. Resolves to `data`. */
export async function apiRequest<T = null>(
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
): Promise<T> {
    const { data } = await send<T>(path, {
        method,
        ...(body === undefined
            ? {}
            : {
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(body),
              }),
    });
    return data;
}

/** An expired session goes to sign-in with a full load, which drops all caches. */
export function redirectIfSignedOut(error: unknown) {
    if (
        error instanceof ApiError &&
        error.code === "UNAUTHENTICATED" &&
        typeof window !== "undefined"
    )
        // A full load on purpose: it discards cached data.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
}

function toActionState(error: unknown): ActionState {
    if (!(error instanceof ApiError))
        return { ok: false, error: "Could not reach the server. Try again." };

    if (error.code === "VALIDATION_ERROR" && Array.isArray(error.details)) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of error.details as {
            path: string;
            message: string;
        }[])
            fieldErrors[issue.path] ??= issue.message;
        return {
            ok: false,
            error: "Check the highlighted fields.",
            fieldErrors,
        };
    }

    if (error.code === "INTERNAL_SERVER_ERROR" && error.requestId)
        return {
            ok: false,
            error: `Something went wrong. Reference: ${error.requestId.slice(0, 8)}`,
        };

    return { ok: false, error: error.message };
}

/** Runs an API call from a form hook and turns failures into form feedback. */
export async function toFormResult(
    request: () => Promise<ActionState | void>,
): Promise<ActionState | void> {
    try {
        return await request();
    } catch (error) {
        redirectIfSignedOut(error);
        return toActionState(error);
    }
}
