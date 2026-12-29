// @vitest-environment jsdom

import { fireEvent, render as renderPlain, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { AccessProvider } from "@/shared/components/access";

import { DashboardShell } from "./dashboard-shell";

const render = (ui: ReactElement) =>
    renderPlain(ui, {
        wrapper: ({ children }) => (
            <AccessProvider access={{ superAdmin: true, keys: [] }}>{children}</AccessProvider>
        ),
    });

vi.mock("@/features/auth/actions", () => ({ signOutAction: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/admin/users/abc" }));

const props = {
    children: <p>Workspace content</p>,
    area: "dashboard" as const,
    userName: "Taylor User",
    userEmail: "taylor@example.com",
};

describe("DashboardShell", () => {
    it("renders the signed-in account and child content", () => {
        render(<DashboardShell {...props} />);

        expect(screen.getByText("Workspace content")).toBeInTheDocument();
        expect(screen.getByText("Taylor User")).toBeInTheDocument();
    });

    it("keeps the user and admin navigation separate", () => {
        const { unmount } = render(<DashboardShell {...props} />);
        for (const link of screen.getAllByRole("link"))
            expect(link.getAttribute("href")).not.toMatch(/^\/admin/);
        unmount();

        render(<DashboardShell {...props} area="admin" />);
        for (const link of screen.getAllByRole("link"))
            expect(link.getAttribute("href")).not.toMatch(/^\/dashboard/);
    });

    it("marks the current section, including its sub-pages", () => {
        render(<DashboardShell {...props} area="admin" />);

        for (const link of screen.getAllByRole("link", { name: "Users" })) {
            expect(link).toHaveAttribute("aria-current", "page");
        }
        expect(
            screen.getAllByRole("link", { name: "Dashboard" })[0],
        ).not.toHaveAttribute("aria-current");
    });

    it("offers the account menu on desktop and mobile layouts", async () => {
        render(<DashboardShell {...props} />);
        const triggers = screen.getAllByRole("button", { name: "Account menu" });
        expect(triggers).toHaveLength(2);

        fireEvent.click(triggers[0]);
        expect(
            await screen.findByRole("menuitem", { name: "Sign out" }),
        ).toBeInTheDocument();
    });
});
