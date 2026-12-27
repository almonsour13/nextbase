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

/** The single HTTP client used by feature API modules. Resolves to `data`. */
export async function apiRequest<T = null>(
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
): Promise<T> {
    const response = await fetch(path, {
        method,
        ...(body === undefined
            ? {}
            : {
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(body),
              }),
    });
    const payload = (await response.json().catch(() => null)) as
        ApiSuccess<T> | ApiFailure | null;

    if (payload?.success) return payload.data;

    throw new ApiError(
        payload?.error.message ?? "Something went wrong. Try again.",
        payload?.error.code ?? "UNKNOWN",
        response.status,
        payload?.error.details,
        payload?.requestId,
    );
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
        return toActionState(error);
    }
}
