import "server-only";

import { z, ZodError, type ZodType } from "zod";

import { AppError } from "@/server/infrastructure/http/errors";

/** Matches the default body limit Server Actions enforced. */
const MAX_BODY_CHARS = 1024 * 1024;

export async function validateJson<TSchema extends ZodType>(
    request: Request,
    schema: TSchema,
): Promise<TSchema["_output"]> {
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS)
        throw new AppError("The request is too large.", "TOO_LARGE", 413);

    let payload: unknown;

    try {
        payload = JSON.parse(text);
    } catch {
        throw new ZodError([
            {
                code: "custom",
                path: [],
                message: "Request body must contain valid JSON.",
            },
        ]);
    }

    return schema.parse(payload);
}

export function validateQuery<TSchema extends ZodType>(
    searchParams: URLSearchParams,
    schema: TSchema,
): TSchema["_output"] {
    const query = Object.fromEntries(searchParams.entries());
    return schema.parse(query);
}

const jsonObjectSchema = z.record(z.string(), z.unknown());

/** A JSON object body. Field rules stay with the service that receives it. */
export function readJsonObject(request: Request) {
    return validateJson(request, jsonObjectSchema);
}
