import "server-only";

import { randomUUID } from "node:crypto";

import { handleApiError } from "@/server/infrastructure/http/errors";

export type RouteContext<TParams extends Record<string, string> = Record<string, string>> = {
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
export function withApiHandler<TParams extends Record<string, string> = Record<string, string>>(
  handler: RouteHandler<TParams>,
): RouteHandler<TParams> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return handleApiError(error, randomUUID());
    }
  };
}
