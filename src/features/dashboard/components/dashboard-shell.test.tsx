// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DashboardShell } from "./dashboard-shell";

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

    it("renders sign-out controls for desktop and mobile layouts", () => {
        render(<DashboardShell {...props} />);

        expect(
            screen.getAllByRole("button", { name: "Sign out" }),
        ).toHaveLength(2);
    });
});
