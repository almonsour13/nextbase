// @vitest-environment jsdom
import { fireEvent, render as renderPlain, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { AccessProvider } from "@/shared/components/access";

import { QuickJump } from "./quick-jump";

const render = (ui: ReactElement) =>
    renderPlain(ui, {
        wrapper: ({ children }) => (
            <AccessProvider access={{ superAdmin: true, keys: [] }}>{children}</AccessProvider>
        ),
    });

vi.mock("next/navigation", () => ({ usePathname: () => "/admin/dashboard" }));

describe("QuickJump", () => {
    it("opens with Ctrl+K and narrows the list", async () => {
        render(<QuickJump shortcut />);
        fireEvent.keyDown(window, { key: "k", ctrlKey: true });
        fireEvent.change(await screen.findByRole("searchbox"), {
            target: { value: "role" },
        });
        expect(screen.getByRole("link", { name: "Roles" })).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Users" })).toBeNull();
    });
});
