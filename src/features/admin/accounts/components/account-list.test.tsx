// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    accountKeys,
    accountSearch,
    invalidateAccounts,
    parseAccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import { AccountList } from "@/features/admin/accounts/components/account-list";

const url = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
    useSearchParams: () => new URLSearchParams(url.search),
}));

const filters = { q: "", status: undefined, page: 1 };
const data = { accounts: [], total: 0, page: 1, totalPages: 1 };

function setup() {
    const client = new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    });
    client.setQueryData(accountKeys.list("USER", filters), data);
    render(
        <QueryClientProvider client={client}>
            <AccountList role="USER" title="Users" timeZone="UTC" />
        </QueryClientProvider>,
    );
    return client;
}

describe("account list", () => {
    beforeEach(() => {
        url.search = "";
        vi.stubGlobal(
            "fetch",
            vi.fn(() => new Promise(() => {})),
        );
    });
    afterEach(() => {
        cleanup();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("does not fetch again when the server already did", () => {
        setup();
        expect(screen.getByText("No accounts found")).toBeTruthy();
        expect(fetch).not.toHaveBeenCalled();
    });

    it("debounces search into the URL", () => {
        vi.useFakeTimers();
        const replace = vi.spyOn(window.history, "replaceState");
        setup();
        fireEvent.change(screen.getByRole("searchbox"), {
            target: { value: "ana " },
        });
        expect(replace).not.toHaveBeenCalled();
        act(() => void vi.advanceTimersByTime(300));
        expect(replace).toHaveBeenCalledWith(null, "", "/?q=ana");
    });

    it("refetches after invalidation", async () => {
        const client = setup();
        void invalidateAccounts(client);
        await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    });

    it("sorts from a column header", () => {
        const push = vi.spyOn(window.history, "pushState");
        const client = new QueryClient({
            defaultOptions: { queries: { staleTime: 60_000 } },
        });
        client.setQueryData(accountKeys.list("USER", filters), {
            ...data,
            accounts: [
                {
                    id: "a",
                    name: "Ana",
                    email: "ana@example.com",
                    status: "ACTIVE",
                    accountRole: "USER",
                    createdAt: "2026-01-01T00:00:00.000Z",
                    lastLoginAt: null,
                },
            ],
        });
        render(
            <QueryClientProvider client={client}>
                <AccountList role="USER" title="Users" timeZone="UTC" />
            </QueryClientProvider>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(push).toHaveBeenCalledWith(null, "", "/?sort=name&dir=asc");
    });

    it("round-trips URL state and drops invalid values", () => {
        expect(
            accountSearch(
                parseAccountFilters({ q: " a ", status: "x", page: "-2" }),
            ),
        ).toBe("?q=a");
        expect(accountSearch({ q: "", status: "ACTIVE", page: 3 })).toBe(
            "?status=ACTIVE&page=3",
        );
    });
});
