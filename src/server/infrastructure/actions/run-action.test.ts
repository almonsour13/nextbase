import { describe, expect, it, vi } from "vitest";

import { AppError } from "@/server/infrastructure/http/errors";

import { runAction } from "./run-action";

const failWith = (error: unknown) =>
    runAction("test", async () => {
        throw error;
    });

describe("runAction", () => {
    it("returns messages for expected failures", async () => {
        await expect(
            failWith(new AppError("Not allowed.", "FORBIDDEN", 403)),
        ).resolves.toEqual({ ok: false, error: "Not allowed." });
        await expect(
            failWith(Object.assign(new Error("Foreign key"), { code: "P2003" })),
        ).resolves.toEqual({
            ok: false,
            error: "A related record no longer exists. Refresh and try again.",
        });
        await expect(
            failWith(new Error("TransactionWriteConflict")),
        ).resolves.toMatchObject({
            error: expect.stringContaining("Try again"),
        });
    });

    it("logs unexpected errors under a reference without exposing them", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => {});
        const result = await failWith(new Error("secret database detail"));

        const reference = result.error?.match(/Reference: (\w+)/)?.[1];
        expect(reference).toBeTruthy();
        expect(result.error).not.toContain("secret");
        expect(log.mock.calls[0]?.[0]).toContain(reference);
        expect(log.mock.calls[0]?.[0]).not.toContain("secret");
    });
});
