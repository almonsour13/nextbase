// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./page-header";

describe("PageHeader", () => {
    it("renders its title, description, eyebrow, and actions", () => {
        render(
            <PageHeader
                eyebrow="Workspace"
                title="Settings"
                description="Manage application settings."
                actions={<button type="button">Save changes</button>}
            />,
        );

        expect(screen.getByText("Workspace")).toBeInTheDocument();
        expect(
            screen.getByRole("heading", { name: "Settings" }),
        ).toBeInTheDocument();
        expect(
            screen.getByText("Manage application settings."),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Save changes" }),
        ).toBeInTheDocument();
    });

    it("omits optional content when it is not provided", () => {
        render(<PageHeader title="Overview" />);
        expect(
            screen.getByRole("heading", { name: "Overview" }),
        ).toBeInTheDocument();
    });
});
