import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/v1/admin/accounts/route";
import { listAccounts } from "@/features/admin/accounts/server/account.service";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";

vi.mock("@/server/infrastructure/authorization/guards", () => ({
    requireAdmin: vi.fn(),
    requireUser: vi.fn(),
}));
vi.mock("@/features/admin/accounts/server/account.service", () => ({
    PAGE_SIZE: 20,
    listAccounts: vi.fn(),
    createAccount: vi.fn(),
}));

const get = (query = "") =>
    GET(new Request(`http://localhost/api/v1/admin/accounts${query}`), {
        params: Promise.resolve({}),
    });

describe("GET /api/v1/admin/accounts", () => {
    beforeEach(() => {
        vi.mocked(requireAdmin).mockResolvedValue({ id: "admin" } as never);
        vi.mocked(listAccounts).mockResolvedValue({
            accounts: [],
            total: 0,
            page: 1,
            totalPages: 1,
            q: "",
            status: undefined,
        });
    });

    it.each([
        ["UNAUTHENTICATED", 401],
        ["FORBIDDEN", 403],
    ])("rejects %s callers", async (code, status) => {
        vi.mocked(requireAdmin).mockRejectedValue(
            new AppError("No.", code, status),
        );
        expect((await get()).status).toBe(status);
        expect(listAccounts).not.toHaveBeenCalled();
    });

    it("falls back to users for an invalid account role", async () => {
        const response = await get("?accountRole=ROOT&page=2");
        expect(response.status).toBe(200);
        expect(listAccounts).toHaveBeenCalledWith(
            "USER",
            expect.objectContaining({ page: "2" }),
        );
    });
});
