import { afterEach, describe, expect, it, vi } from "vitest";

import { apiGet, apiRequest, toFormResult } from "./api-client";

const respond = (status: number, body: unknown) =>
    vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response(JSON.stringify(body), { status })),
    );
const run = () =>
    toFormResult(async () => void (await apiRequest("POST", "/x")));

describe("api client", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("maps validation details to field errors", async () => {
        respond(422, {
            success: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "The submitted data is invalid.",
                details: [{ path: "name", message: "Too short." }],
            },
        });
        await expect(run()).resolves.toEqual({
            ok: false,
            error: "Check the highlighted fields.",
            fieldErrors: { name: "Too short." },
        });
    });

    it("shows a log reference for unexpected errors", async () => {
        respond(500, {
            success: false,
            error: { code: "INTERNAL_SERVER_ERROR", message: "Unexpected." },
            requestId: "abcd1234-0000",
        });
        await expect(run()).resolves.toEqual({
            ok: false,
            error: "Something went wrong. Reference: abcd1234",
        });
    });

    it("handles network failures", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError()));
        await expect(run()).resolves.toMatchObject({ ok: false });
    });
});

describe("api reads", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("returns data with pagination meta", async () => {
        respond(200, { success: true, data: [1], meta: { total: 1 } });
        await expect(apiGet("/x")).resolves.toEqual({
            data: [1],
            meta: { total: 1 },
        });
    });

    it.each([
        ["UNAUTHENTICATED", 401, 1],
        ["FORBIDDEN", 403, 0],
    ])("%s: redirects to sign-in only when signed out", async (code, status, times) => {
        const assign = vi.fn();
        vi.stubGlobal("window", { location: { assign } });
        respond(status, { success: false, error: { code, message: "No." } });
        await toFormResult(async () => void (await apiGet("/x")));
        expect(assign).toHaveBeenCalledTimes(times);
    });
});
