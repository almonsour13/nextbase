// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DashboardShell } from "./dashboard-shell";

vi.mock("@/auth", () => ({
  signOut: vi.fn(),
}));

describe("DashboardShell", () => {
  const baseProps = {
    children: <p>Workspace content</p>,
    userName: "Taylor User",
    userEmail: "taylor@example.com",
    roleNames: ["Workspace member"],
    permissionCount: 2,
    canAccessAdministration: false,
  };

  it("renders the workspace identity and child content", () => {
    render(<DashboardShell {...baseProps} />);

    expect(screen.getAllByText("Nextbase").length).toBeGreaterThan(0);
    expect(screen.getByText("Workspace content")).toBeInTheDocument();
    expect(screen.getAllByText("Taylor User").length).toBeGreaterThan(0);
    expect(screen.getByText(/2 effective permissions/)).toBeInTheDocument();
  });

  it("hides administration navigation without management permission", () => {
    render(<DashboardShell {...baseProps} />);

    expect(
      screen.queryByRole("link", { name: "Administration" }),
    ).not.toBeInTheDocument();
  });

  it("shows administration navigation when management access is granted", () => {
    render(
      <DashboardShell {...baseProps} canAccessAdministration />,
    );

    expect(
      screen.getAllByRole("link", { name: "Administration" }).length,
    ).toBeGreaterThan(0);
  });

  it("renders sign-out controls for desktop and mobile layouts", () => {
    render(<DashboardShell {...baseProps} />);

    expect(screen.getAllByRole("button", { name: "Sign out" })).toHaveLength(2);
  });
});
