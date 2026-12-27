import "server-only";

import { ZodError, type ZodType } from "zod";

export async function validateJson<TSchema extends ZodType>(
    request: Request,
    schema: TSchema,
): Promise<TSchema["_output"]> {
    let payload: unknown;

    try {
        payload = await request.json();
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
