import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { authenticateCredentials } from "@/server/infrastructure/auth/authenticate";
import { hashPassword } from "@/server/infrastructure/auth/password";
import { getValidSessionVersion } from "@/server/infrastructure/auth/session";
import { prisma } from "@/server/infrastructure/prisma/client";

vi.mock("@/server/infrastructure/prisma/client", () => ({
    prisma: { user: { findUnique: vi.fn() } },
}));

let passwordHash: string;
let attempt = 0;
// A fresh address per test keeps the in-memory rate limiter from leaking between them.
const email = () => `person${attempt}@example.test`;

const found = (overrides: object = {}) =>
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: "u1",
        name: "P",
        email: email(),
        image: null,
        status: "ACTIVE",
        sessionVersion: 2,
        passwordHash,
        ...overrides,
    } as never);

const signIn = (password = "right-password") =>
    authenticateCredentials({ email: email(), password }, new Headers());

describe("credential sign-in", () => {
    beforeAll(async () => {
        passwordHash = await hashPassword("right-password");
    });
    beforeEach(() => {
        attempt += 1;
        vi.mocked(prisma.user.findUnique).mockReset();
    });

    it("returns only public fields on success", async () => {
        found();
        await expect(signIn()).resolves.toEqual({
            status: "ok",
            user: { id: "u1", name: "P", email: email(), image: null },
        });
    });

    it.each([
        ["a wrong password", {}, "wrong-password"],
        ["an inactive account", { status: "INACTIVE" }, "right-password"],
        ["a suspended account", { status: "SUSPENDED" }, "right-password"],
        ["a Google-only account", { passwordHash: null }, "right-password"],
    ])("rejects %s", async (_case, overrides, password) => {
        found(overrides);
        await expect(signIn(password)).resolves.toEqual({ status: "invalid" });
    });

    it("limits repeated attempts from one client", async () => {
        vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
        for (let i = 0; i < 5; i++)
            await expect(signIn()).resolves.toEqual({ status: "invalid" });
        await expect(signIn()).resolves.toEqual({ status: "rate_limited" });
    });

    it("invalidates sessions by status and version", async () => {
        found();
        await expect(getValidSessionVersion("u1", 2)).resolves.toBe(2);
        await expect(getValidSessionVersion("u1", 1)).resolves.toBeNull();
        found({ status: "SUSPENDED" });
        await expect(getValidSessionVersion("u1", 2)).resolves.toBeNull();
        vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
        await expect(getValidSessionVersion("u1", 2)).resolves.toBeNull();
    });
});
