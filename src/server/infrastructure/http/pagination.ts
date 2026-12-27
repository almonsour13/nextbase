import { z } from "zod";

const positiveInteger = z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().positive());

export const paginationSchema = z.object({
    page: positiveInteger.optional().default(1),
    pageSize: positiveInteger.optional().default(20),
});

export type PaginationInput = z.input<typeof paginationSchema>;
export type Pagination = z.output<typeof paginationSchema>;

export function parsePagination(searchParams: URLSearchParams): Pagination {
    const parsed = paginationSchema.parse({
        page: searchParams.get("page") ?? undefined,
        pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return {
        page: parsed.page,
        pageSize: Math.min(parsed.pageSize, 100),
    };
}

export function getPaginationArgs(pagination: Pagination) {
    return {
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
    };
}

export function buildPaginationMeta(pagination: Pagination, total: number) {
    return {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total,
        totalPages: Math.ceil(total / pagination.pageSize),
    };
}
