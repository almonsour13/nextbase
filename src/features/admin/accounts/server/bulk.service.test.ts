import { describe, expect, it, vi } from "vitest";

import { setAccountStatus } from "@/features/admin/accounts/server/account.service";
import { ConflictError } from "@/server/infrastructure/http/errors";
import { bulkUpdateAccounts } from "./bulk.service";

vi.mock("@/server/infrastructure/authorization/guards", () => ({
    requireAdmin: vi.fn(),
}));
vi.mock("@/features/admin/accounts/server/account.service", () => ({
    setAccountStatus: vi.fn(),
}));
vi.mock("@/features/admin/roles/server/role.service", () => ({
    assignRoleToUser: vi.fn(),
}));

const a = "cjld2cjxh0000qzrmn831i7rn";
const b = "cjld2cyuq0000t3rmniod1foy";

describe("bulkUpdateAccounts", () => {
    it("continues past a refused account and reports it", async () => {
        vi.mocked(setAccountStatus).mockRejectedValueOnce(
            new ConflictError("Not yourself."),
        );
        await expect(
            bulkUpdateAccounts({ action: "deactivate", ids: [a, b, b] }),
        ).resolves.toEqual({ updated: 1, failed: 1, reason: "Not yourself." });
    });

    it("rejects an empty selection", async () => {
        await expect(
            bulkUpdateAccounts({ action: "activate", ids: [] }),
        ).rejects.toThrow();
    });
});
