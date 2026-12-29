import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/server/infrastructure/auth/auth";
import { prisma } from "@/server/infrastructure/prisma/client";

import {
    AuthenticationRequiredError,
    PermissionDeniedError,
    assertHoldsKeys,
    getUserPermissions,
    hasPermission,
    requirePermission,
} from "./permissions";

vi.mock("@/server/infrastructure/auth/auth", () => ({
    auth: vi.fn(),
}));

vi.mock("@/server/infrastructure/prisma/client", () => ({
    prisma: {
        user: {
            findUnique: vi.fn(async () => ({ status: "ACTIVE", mustChangePassword: false })),
        },
        userRole: {
            findFirst: vi.fn(),
            findMany: vi.fn(),
        },
    },
}));

describe("permission helpers", () => {
    it("gives a Super Admin permissions that no role lists", async () => {
        vi.mocked(prisma.userRole.findFirst).mockResolvedValueOnce({
            userId: "user-1",
        } as never);

        await expect(hasPermission("user-1", "added.later")).resolves.toBe(
            true,
        );
    });

    beforeEach(() => {
        vi.mocked(auth).mockReset();
        vi.mocked(prisma.userRole.findFirst).mockReset();
        vi.mocked(prisma.userRole.findMany).mockReset();
    });

    it("checks a permission through the user's role assignments", async () => {
        vi.mocked(prisma.userRole.findFirst).mockResolvedValueOnce(null);
        vi.mocked(prisma.userRole.findFirst).mockResolvedValue({
            userId: "user-1",
        } as never);

        await expect(hasPermission("user-1", "projects.read")).resolves.toBe(
            true,
        );
        expect(prisma.userRole.findFirst).toHaveBeenLastCalledWith({
            where: {
                userId: "user-1",
                role: {
                    permissions: {
                        some: {
                            permission: { key: "projects.read" },
                        },
                    },
                },
            },
            select: { userId: true },
        });
    });

    it("refuses a temporary password even with the permission", async () => {
        vi.mocked(auth).mockResolvedValue({ user: { id: "user-1" } } as never);
        vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
            status: "ACTIVE",
            mustChangePassword: true,
        } as never);

        await expect(requirePermission("projects.read")).rejects.toMatchObject({
            code: "PASSWORD_CHANGE_REQUIRED",
        });
    });

    it("stops an admin granting permissions they do not hold", async () => {
        vi.mocked(prisma.userRole.findFirst).mockResolvedValue(null);
        vi.mocked(prisma.userRole.findMany).mockResolvedValue([
            { role: { permissions: [{ permission: { key: "roles.manage" } }] } },
        ] as never);

        await expect(assertHoldsKeys("admin-1", ["roles.manage"])).resolves.toBeUndefined();
        await expect(
            assertHoldsKeys("admin-1", ["admins.manage"]),
        ).rejects.toBeInstanceOf(PermissionDeniedError);
    });

    it("returns false when no matching assignment exists", async () => {
        vi.mocked(prisma.userRole.findFirst).mockResolvedValue(null);

        await expect(hasPermission("user-1", "projects.read")).resolves.toBe(
            false,
        );
    });

    it("returns unique effective permission keys across roles", async () => {
        vi.mocked(prisma.userRole.findMany).mockResolvedValue([
            {
                role: {
                    permissions: [
                        { permission: { key: "projects.read" } },
                        { permission: { key: "projects.write" } },
                    ],
                },
            },
            {
                role: {
                    permissions: [{ permission: { key: "projects.read" } }],
                },
            },
        ] as never);

        await expect(getUserPermissions("user-1")).resolves.toEqual([
            "projects.read",
            "projects.write",
        ]);
    });

    it("requires an authenticated session", async () => {
        vi.mocked(auth).mockResolvedValue(null as never);

        await expect(requirePermission("projects.read")).rejects.toBeInstanceOf(
            AuthenticationRequiredError,
        );
    });

    it("rejects authenticated users without the requested permission", async () => {
        vi.mocked(auth).mockResolvedValue({
            user: { id: "user-1" },
        } as never);
        vi.mocked(prisma.userRole.findFirst).mockResolvedValue(null);

        await expect(requirePermission("projects.read")).rejects.toBeInstanceOf(
            PermissionDeniedError,
        );
    });

    it("returns the authenticated user ID when permission is granted", async () => {
        vi.mocked(auth).mockResolvedValue({
            user: { id: "user-1" },
        } as never);
        vi.mocked(prisma.userRole.findFirst).mockResolvedValue({
            userId: "user-1",
        } as never);

        await expect(requirePermission("projects.read")).resolves.toEqual({
            userId: "user-1",
        });
    });
});
