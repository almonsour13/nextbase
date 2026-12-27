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
