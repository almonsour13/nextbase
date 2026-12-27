import { NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
    AppError,
    ConflictError,
    NotFoundError,
    handleApiError,
} from "./errors";

describe("handleApiError", () => {
    it("maps application errors to their declared status and code", async () => {
        const response = handleApiError(
            new AppError("A rule was not satisfied.", "RULE_VIOLATION", 422),
            "request-123",
        );

        expect(response).toBeInstanceOf(NextResponse);
        expect(response.status).toBe(422);
        await expect(response.json()).resolves.toEqual({
            success: false,
            error: {
                code: "RULE_VIOLATION",
                message: "A rule was not satisfied.",
            },
            requestId: "request-123",
        });
    });

    it("maps not-found and conflict errors", () => {
        expect(handleApiError(new NotFoundError()).status).toBe(404);
        expect(handleApiError(new ConflictError()).status).toBe(409);
    });

    it("maps Zod validation errors without exposing raw input", async () => {
        let validationError: unknown;
        try {
            z.object({ name: z.string() }).parse({ name: 42 });
        } catch (error) {
            validationError = error;
        }

        const response = handleApiError(validationError, "request-456");

        expect(response.status).toBe(422);
        await expect(response.json()).resolves.toMatchObject({
            success: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "The submitted data is invalid.",
                details: [{ path: "name" }],
            },
            requestId: "request-456",
        });
    });

    it("maps Prisma unique constraint errors to conflict", async () => {
        const error = Object.assign(new Error("Unique constraint"), {
            code: "P2002",
        });
        const response = handleApiError(error);

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toMatchObject({
            error: { code: "CONFLICT" },
        });
    });

    it("returns a generic response for unexpected errors", async () => {
        const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        const response = handleApiError(new Error("sensitive internal detail"));

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toMatchObject({
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "An unexpected error occurred.",
            },
        });
        expect(logSpy).toHaveBeenCalled();
        expect(logSpy.mock.calls[0]?.[0]).not.toContain(
            "sensitive internal detail",
        );
    });
});
