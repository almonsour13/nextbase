import { beforeEach, describe, expect, it, vi } from "vitest";

import { getEmailSender } from "@/server/infrastructure/email";
import { prisma } from "@/server/infrastructure/prisma/client";
import { sendVerificationEmail, verifyEmail } from "./verification.service";

vi.mock("@/config/env", () => ({
    getServerEnv: () => ({ APP_URL: "https://app.test" }),
}));
vi.mock("@/server/infrastructure/authorization/guards", () => ({
    requireUser: vi.fn(),
}));
vi.mock("@/server/infrastructure/email", () => ({ getEmailSender: vi.fn() }));
vi.mock("@/server/infrastructure/prisma/client", () => {
    const db = {
        verificationToken: {
            findUnique: vi.fn(),
            deleteMany: vi.fn(),
            create: vi.fn(),
        },
        user: { updateMany: vi.fn() },
        $transaction: vi.fn(),
    };
    return { prisma: db };
});

const record = (expires: number) => ({
    identifier: "verify-email:u1:a@example.test",
    token: "hash",
    expires: new Date(Date.now() + expires),
});

describe("email verification", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(prisma.$transaction).mockImplementation((async (
            run: unknown,
        ) => (typeof run === "function" ? run(prisma) : run)) as never);
        vi.mocked(prisma.verificationToken.deleteMany).mockResolvedValue({
            count: 1,
        });
        vi.mocked(prisma.user.updateMany).mockResolvedValue({ count: 1 });
    });

    it("emails the token and stores only its hash", async () => {
        const send = vi.fn();
        vi.mocked(getEmailSender).mockReturnValue(send);
        await sendVerificationEmail("u1", "a@example.test");
        const token = /token=([\w-]+)/.exec(send.mock.calls[0][0].text)![1];
        const stored = vi.mocked(prisma.verificationToken.create).mock
            .calls[0][0];
        expect(stored.data.token).not.toBe(token);
    });

    it("verifies the address the link was sent to", async () => {
        vi.mocked(prisma.verificationToken.findUnique).mockResolvedValue(
            record(60_000),
        );
        await verifyEmail("t");
        expect(prisma.user.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: "u1", email: "a@example.test", status: "ACTIVE" },
            }),
        );
    });

    it("rejects expired, unknown and reused links", async () => {
        const find = vi.mocked(prisma.verificationToken.findUnique);
        find.mockResolvedValueOnce(record(-1)).mockResolvedValueOnce(null);
        await expect(verifyEmail("t")).rejects.toThrow("invalid");
        await expect(verifyEmail("t")).rejects.toThrow("invalid");
        find.mockResolvedValue(record(60_000));
        vi.mocked(prisma.verificationToken.deleteMany).mockResolvedValue({
            count: 0,
        });
        await expect(verifyEmail("t")).rejects.toThrow("invalid");
    });
});
