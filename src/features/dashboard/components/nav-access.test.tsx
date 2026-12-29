// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccessProvider } from "@/shared/components/access";

import { NavLinks } from "./nav-links";

vi.mock("next/navigation", () => ({ usePathname: () => "/admin/dashboard" }));

const names = () => screen.getAllByRole("link").map((link) => link.textContent);
const show = (keys: string[]) =>
    render(
        <AccessProvider access={{ superAdmin: false, keys }}>
            <NavLinks area="admin" label="Admin" />
        </AccessProvider>,
    );

describe("permission-based navigation", () => {
    afterEach(cleanup);

    it("shows only the dashboard without permissions", () => {
        show([]);
        expect(names()).toEqual(["Dashboard"]);
        expect(screen.queryByText("People")).toBeNull();
    });

    it("shows the sections the permissions allow", () => {
        show(["users.view", "activity.view"]);
        expect(names()).toEqual(["Dashboard", "Users", "Activity"]);
    });

    it("shows nothing protected when there is no provider", () => {
        render(<NavLinks area="admin" label="Admin" />);
        expect(names()).toEqual(["Dashboard"]);
    });
});
