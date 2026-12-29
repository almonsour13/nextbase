import { beforeEach, describe, expect, it, vi } from "vitest";

import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { isSuperAdmin } from "@/server/infrastructure/authorization/permissions";
import { AppError } from "@/server/infrastructure/http/errors";

import {
    createAccount,
    deleteAccount,
    listAccounts,
    setAccountRole,
    setAccountStatus,
} from "./account.service";

const tx = vi.hoisted(() => ({
    user: {
        count: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
    passwordResetToken: { deleteMany: vi.fn() },
    auditEvent: { create: vi.fn() },
}));

vi.mock("@/server/infrastructure/authorization/permissions", () => ({
    assertCanManageAccount: vi.fn(),
    isSuperAdmin: vi.fn(async (id: string) => id === "owner"),
    DEFAULT_ADMIN: "admin",
    SUPER_ADMIN: "super_admin",
}));
vi.mock("@/server/infrastructure/authorization/guards", () => ({
    requireAdmin: vi.fn(),
}));
vi.mock("@/server/infrastructure/auth/password-reset", () => ({
    createPasswordResetLink: vi.fn(),
}));
vi.mock("@/server/infrastructure/prisma/client", () => ({
    prisma: {
        ...tx,
        $transaction: vi.fn((run: (client: typeof tx) => unknown) => run(tx)),
    },
}));

describe("account administration rules", () => {
    it("never changes the Super Admin", async () => {
        vi.mocked(requireAdmin).mockResolvedValue({ id: "a1" } as never);
        tx.user.count.mockResolvedValue(1);

        await expect(setAccountStatus("owner", "SUSPENDED")).rejects.toThrow(
            "cannot be changed",
        );
        expect(tx.user.update).not.toHaveBeenCalled();
    });

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(requireAdmin).mockResolvedValue({ id: "me" } as never);
        tx.user.count.mockResolvedValue(1);
        tx.user.findUnique.mockResolvedValue({
            id: "other",
            accountRole: "USER",
        });
    });

    it("checks authorization before doing anything", async () => {
        vi.mocked(requireAdmin).mockRejectedValue(
            new AppError("No.", "FORBIDDEN", 403),
        );

        for (const call of [
            () => listAccounts("USER", {}),
            () => createAccount({}),
            () => setAccountRole("other", "ADMIN"),
            () => deleteAccount("other"),
        ]) {
            await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
        }
        expect(tx.user.update).not.toHaveBeenCalled();
        expect(tx.user.delete).not.toHaveBeenCalled();
    });

    it("stops administrators changing their own access", async () => {
        for (const call of [
            () => setAccountStatus("me", "INACTIVE"),
            () => setAccountRole("me", "USER"),
            () => deleteAccount("me"),
        ]) {
            await expect(call()).rejects.toMatchObject({
                code: "SELF_CHANGE_BLOCKED",
            });
        }
    });

    it("rejects an actor who lost access before the transaction ran", async () => {
        tx.user.count.mockResolvedValue(0);
        await expect(
            setAccountStatus("other", "SUSPENDED"),
        ).rejects.toMatchObject({
            code: "FORBIDDEN",
        });
        expect(tx.user.update).not.toHaveBeenCalled();
    });

    it("signs out and revokes reset links when suspending", async () => {
        await setAccountStatus("other", "SUSPENDED");
        expect(tx.user.update).toHaveBeenCalledWith({
            where: { id: "other" },
            data: { status: "SUSPENDED", sessionVersion: { increment: 1 } },
        });
        expect(tx.passwordResetToken.deleteMany).toHaveBeenCalledWith({
            where: { userId: "other" },
        });
        expect(tx.auditEvent.create).toHaveBeenCalled();
    });

    it("does not delete an administrator", async () => {
        tx.user.findUnique.mockResolvedValue({
            id: "other",
            accountRole: "ADMIN",
        });
        await expect(deleteAccount("other")).rejects.toMatchObject({
            code: "CONFLICT",
        });
        expect(tx.user.delete).not.toHaveBeenCalled();
    });

    it("validates new account input", async () => {
        await expect(
            createAccount({
                name: "A",
                email: "bad",
                password: "short",
                accountRole: "OWNER",
            }),
        ).rejects.toThrow();
    });
});

describe("Super Admin protection", () => {
    it("refuses to demote a Super Admin", async () => {
        vi.mocked(requireAdmin).mockResolvedValue({ id: "actor" } as never);
        vi.mocked(isSuperAdmin).mockResolvedValue(true);
        tx.user.count.mockResolvedValue(1);

        await expect(setAccountRole("owner", "USER")).rejects.toMatchObject({
            status: 403,
        });
        expect(tx.user.update).not.toHaveBeenCalled();
    });
});
