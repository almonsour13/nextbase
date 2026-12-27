import { NextResponse } from "next/server";

import type { ApiFailure, ApiMeta, ApiSuccess } from "@/shared/types/api";

export type { ApiFailure, ApiMeta, ApiSuccess };

export function apiSuccess<T>(
    data: T,
    options: { status?: number; meta?: ApiMeta } = {},
) {
    const body: ApiSuccess<T> = {
        success: true,
        data,
        ...(options.meta ? { meta: options.meta } : {}),
    };

    return NextResponse.json(body, { status: options.status ?? 200 });
}

export function apiFailure(
    error: ApiFailure["error"],
    options: { status?: number; requestId?: string } = {},
) {
    const body: ApiFailure = {
        success: false,
        error,
        ...(options.requestId ? { requestId: options.requestId } : {}),
    };

    return NextResponse.json(body, { status: options.status ?? 400 });
}
