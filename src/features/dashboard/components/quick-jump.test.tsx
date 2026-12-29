// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QuickJump } from "./quick-jump";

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
