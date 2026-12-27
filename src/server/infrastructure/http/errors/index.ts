import "server-only";

import { ZodError } from "zod";

import { describeError, logger } from "@/server/infrastructure/logging/logger";
import { apiFailure } from "@/server/infrastructure/http/responses";

export class AppError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly status: number = 400,
        public readonly details?: unknown,
    ) {
        super(message);
        this.name = "AppError";
    }
}

export class NotFoundError extends AppError {
    constructor(message = "The requested resource was not found.") {
        super(message, "NOT_FOUND", 404);
        this.name = "NotFoundError";
    }
}

export class ConflictError extends AppError {
    constructor(
        message = "The request conflicts with the current resource state.",
    ) {
        super(message, "CONFLICT", 409);
        this.name = "ConflictError";
    }
}

type PrismaKnownError = Error & { code?: string };

function isPrismaKnownError(error: unknown): error is PrismaKnownError {
    return (
        error instanceof Error &&
        typeof (error as PrismaKnownError).code === "string" &&
        (error as PrismaKnownError).code!.startsWith("P")
    );
}

export function handleApiError(
    error: unknown,
    requestId?: string,
    context?: Record<string, unknown>,
) {
    if (error instanceof AppError) {
        return apiFailure(
            {
                code: error.code,
                message: error.message,
                ...(error.details !== undefined
                    ? { details: error.details }
                    : {}),
            },
            { status: error.status, requestId },
        );
    }

    if (error instanceof ZodError) {
        return apiFailure(
            {
                code: "VALIDATION_ERROR",
                message: "The submitted data is invalid.",
                details: error.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message,
                })),
            },
            { status: 422, requestId },
        );
    }

    if (isPrismaKnownError(error)) {
        if (error.code === "P2002") {
            return apiFailure(
                {
                    code: "CONFLICT",
                    message: "A record with these details already exists.",
                },
                { status: 409, requestId },
            );
        }

        if (error.code === "P2025") {
            return apiFailure(
                {
                    code: "NOT_FOUND",
                    message: "That record no longer exists.",
                },
                { status: 404, requestId },
            );
        }

        if (error.code === "P2003") {
            return apiFailure(
                {
                    code: "RELATION_CONFLICT",
                    message:
                        "A related record no longer exists. Refresh and try again.",
                },
                { status: 409, requestId },
            );
        }
    }

    // The pg driver adapter reports serialization failures by message, without a Prisma code.
    if (
        (isPrismaKnownError(error) && error.code === "P2034") ||
        (error instanceof Error && error.message === "TransactionWriteConflict")
    ) {
        return apiFailure(
            {
                code: "CONFLICT",
                message:
                    "Someone else changed this at the same time. Try again.",
            },
            { status: 409, requestId },
        );
    }

    logger.error("Unhandled API error", {
        requestId,
        ...context,
        ...describeError(error),
    });

    return apiFailure(
        {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred.",
        },
        { status: 500, requestId },
    );
}
