import "server-only";

import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";

import {
    requireAdmin,
    requireUser,
} from "@/server/infrastructure/authorization/guards";
import { AppError, handleApiError } from "@/server/infrastructure/http/errors";

export type RouteContext<
    TParams extends Record<string, string> = Record<string, string>,
> = {
    params: Promise<TParams>;
};

type RouteHandler<TParams extends Record<string, string>> = (
    request: Request,
    context: RouteContext<TParams>,
) => Response | Promise<Response>;

/**
 * Wrap a Route Handler so thrown application, validation, authorization, and
 * database errors use the foundation's consistent API error envelope.
 */
export function withApiHandler<
    TParams extends Record<string, string> = Record<string, string>,
>(handler: RouteHandler<TParams>): RouteHandler<TParams> {
    return async (request, context) => {
        try {
            assertSameOrigin(request);
            return await handler(request, context);
        } catch (error) {
            // Let Next.js handle its own control-flow errors (redirect, notFound).
            unstable_rethrow(error);
            return handleApiError(error, randomUUID(), {
                method: request.method,
                path: new URL(request.url).pathname,
            });
        }
    };
}

/** `withApiHandler` for signed-in accounts: 401 before the body is read. */
export function withUserHandler<
    TParams extends Record<string, string> = Record<string, string>,
>(handler: RouteHandler<TParams>): RouteHandler<TParams> {
    return withApiHandler<TParams>(async (request, context) => {
        await requireUser();
        return handler(request, context);
    });
}

/** `withApiHandler` for administrators: 401 or 403 before the body is read. */
export function withAdminHandler<
    TParams extends Record<string, string> = Record<string, string>,
>(handler: RouteHandler<TParams>): RouteHandler<TParams> {
    return withApiHandler<TParams>(async (request, context) => {
        await requireAdmin();
        return handler(request, context);
    });
}

/**
 * Cookie-authenticated writes must come from this site. Browsers always send
 * Origin on cross-origin writes; this mirrors the Server Action CSRF check.
 */
function assertSameOrigin(request: Request) {
    if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;
    const origin = request.headers.get("origin");
    if (!origin) return;

    const host =
        request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
        request.headers.get("host") ||
        new URL(request.url).host;
    if (!URL.canParse(origin) || new URL(origin).host !== host) {
        throw new AppError(
            "Cross-origin requests are not allowed.",
            "FORBIDDEN",
            403,
        );
    }
}
