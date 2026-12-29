// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { permissionKeys } from "@/features/admin/permissions/api/permissions-queries";
import { AccessProvider } from "@/shared/components/access";
import { PermissionList } from "@/features/admin/permissions/components/permission-list";
import { usePermissionMutations } from "@/features/admin/permissions/hooks/use-permission-mutations";

vi.mock("next/navigation", () => ({
    useSearchParams: () => new URLSearchParams("q=export"),
    useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

const item = (id: string, name: string) => ({
    id,
    name,
    key: `x.${id}`,
    category: "Reports",
    description: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    _count: { roles: 0 },
    roles: [],
});

function wrap() {
    const client = new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000 } },
    });
    client.setQueryData(permissionKeys.list(), [
        item("1", "Export data"),
        item("2", "View data"),
    ]);
    client.setQueryData(["roles", "list"], []);
    const wrapper = ({ children }: { children: ReactNode }) => (
        <AccessProvider access={{ superAdmin: true, keys: [] }}>
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </AccessProvider>
    );
    return { client, wrapper };
}

describe("permissions", () => {
    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("filters by the search in the URL", () => {
        render(<PermissionList />, { wrapper: wrap().wrapper });
        expect(screen.getByText("Export data")).toBeTruthy();
        expect(screen.queryByText("View data")).toBeNull();
    });

    it("invalidates permissions and role counts after a delete", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => Response.json({ success: true, data: null })),
        );
        const { client, wrapper } = wrap();
        const { result } = renderHook(usePermissionMutations, { wrapper });
        await result.current.remove("1");
        for (const key of [permissionKeys.list(), ["roles", "list"]])
            expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    });
});
