import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as createRoleRoute } from "@/app/api/v1/admin/roles/route";
import { createRole } from "@/features/admin/roles/server/role.service";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import { AppError } from "@/server/infrastructure/http/errors";

vi.mock("@/server/infrastructure/authorization/guards", () => ({
    requireAdmin: vi.fn(),
    requireUser: vi.fn(),
}));
vi.mock("@/features/admin/roles/server/role.service", () => ({
    createRole: vi.fn(),
    listRoles: vi.fn(),
}));

const post = (body: string, headers: Record<string, string> = {}) =>
    createRoleRoute(
        new Request("http://localhost/api/v1/admin/roles", {
            method: "POST",
            headers: { host: "localhost", ...headers },
            body,
        }),
        { params: Promise.resolve({}) },
    );

describe("/api/v1 route handlers", () => {
    beforeEach(() => {
        vi.mocked(requireAdmin).mockResolvedValue({ id: "admin" } as never);
        vi.mocked(createRole).mockResolvedValue({ id: "role" } as never);
    });

    it("creates through the feature service", async () => {
        const response = await post('{"name":"Editor"}', {
            origin: "http://localhost",
        });
        expect(response.status).toBe(201);
        expect(createRole).toHaveBeenCalledWith({ name: "Editor" });
    });

    it.each([
        ["UNAUTHENTICATED", 401],
        ["FORBIDDEN", 403],
    ])("returns %s before touching the service", async (code, status) => {
        vi.mocked(requireAdmin).mockRejectedValue(
            new AppError("No.", code, status),
        );
        expect((await post("{}")).status).toBe(status);
        expect(createRole).not.toHaveBeenCalled();
    });

    it("rejects cross-origin writes", async () => {
        const response = await post("{}", { origin: "https://evil.example" });
        expect(response.status).toBe(403);
        expect(createRole).not.toHaveBeenCalled();
    });

    it("rejects malformed and oversized bodies", async () => {
        expect((await post("not json")).status).toBe(422);
        expect((await post("x".repeat(1024 * 1024 + 1))).status).toBe(413);
        expect(createRole).not.toHaveBeenCalled();
    });
});
