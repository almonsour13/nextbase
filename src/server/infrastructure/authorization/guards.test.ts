import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/server/infrastructure/auth/auth";
import { prisma } from "@/server/infrastructure/prisma/client";

import {
    requireAdmin,
    requireAdminPage,
    requireMemberPage,
    requireUser,
} from "./guards";

vi.mock("@/server/infrastructure/auth/auth", () => ({ auth: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("next/navigation", () => ({
    redirect: (path: string) => {
        throw new Error(`redirect:${path}`);
    },
}));
vi.mock("@/server/infrastructure/prisma/client", () => ({
    prisma: { user: { findUnique: vi.fn() } },
}));

function signedInAs(
    user: { accountRole: "ADMIN" | "USER"; status?: string } | null,
) {
    vi.mocked(auth).mockResolvedValue(
        (user ? { user: { id: "u1" } } : null) as never,
    );
    vi.mocked(prisma.user.findUnique).mockResolvedValue(
        (user ? { id: "u1", status: "ACTIVE", ...user } : null) as never,
    );
}

describe("authorization guards", () => {
    beforeEach(() => vi.clearAllMocks());

    it("rejects anonymous requests", async () => {
        signedInAs(null);
        await expect(requireUser()).rejects.toMatchObject({ status: 401 });
        await expect(requireAdminPage()).rejects.toThrow("redirect:/login");
    });

    it("keeps regular users out of admin operations", async () => {
        signedInAs({ accountRole: "USER" });
        await expect(requireAdmin()).rejects.toMatchObject({ status: 403 });
        await expect(requireAdminPage()).rejects.toThrow("redirect:/dashboard");
    });

    it.each(["INACTIVE", "SUSPENDED"])(
        "treats a %s account as signed out",
        async (status) => {
            signedInAs({ accountRole: "ADMIN", status });
            await expect(requireAdmin()).rejects.toMatchObject({ status: 401 });
        },
    );

    it("sends administrators to their own dashboard", async () => {
        signedInAs({ accountRole: "ADMIN" });
        await expect(requireMemberPage()).rejects.toThrow(
            "redirect:/admin/dashboard",
        );
        signedInAs({ accountRole: "USER" });
        await expect(requireMemberPage()).resolves.toMatchObject({ id: "u1" });
    });

    it("allows an active administrator", async () => {
        signedInAs({ accountRole: "ADMIN" });
        await expect(requireAdmin()).resolves.toMatchObject({ id: "u1" });
    });
});
