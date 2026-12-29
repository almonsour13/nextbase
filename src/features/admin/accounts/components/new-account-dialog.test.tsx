// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NewAccountDialog } from "@/features/admin/accounts/components/new-account-dialog";

vi.mock("next/navigation", () => ({
    useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

describe("NewAccountDialog", () => {
    afterEach(cleanup);

    it("asks before discarding typed values", async () => {
        render(
            <QueryClientProvider client={new QueryClient()}>
                <NewAccountDialog role="USER" label="Add user" />
            </QueryClientProvider>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Add user" }));
        const name = await screen.findByLabelText("Name");
        fireEvent.change(name, { target: { value: "Ana" } });
        fireEvent.keyDown(name, { key: "Escape" });

        fireEvent.click(
            await screen.findByRole("button", { name: "Continue editing" }),
        );
        expect(screen.getByDisplayValue("Ana")).toBeTruthy();
    });
});
