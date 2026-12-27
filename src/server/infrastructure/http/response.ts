import { NextResponse } from "next/server";

export type ApiMeta = {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
    [key: string]: unknown;
};

export type ApiSuccess<T> = {
    success: true;
    data: T;
    meta?: ApiMeta;
};

export type ApiFailure = {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
    requestId?: string;
};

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
