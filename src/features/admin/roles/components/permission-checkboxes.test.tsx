// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ActionForm } from "@/shared/components/action-form";

import { PermissionCheckboxes } from "./permission-checkboxes";

describe("PermissionCheckboxes", () => {
    afterEach(cleanup);

    it("submits a list even when there is only one box", async () => {
        const action = vi.fn(async () => ({ ok: true }));
        render(
            <ActionForm
                schema={z.object({ permissionIds: z.array(z.string()) })}
                action={action}
                defaultValues={{ permissionIds: [] }}
                submitLabel="Save"
            >
                <PermissionCheckboxes
                    groups={[
                        [
                            "Reports",
                            [{ id: "a", name: "View", key: "reports.view" }],
                        ],
                    ]}
                />
            </ActionForm>,
        );

        fireEvent.click(screen.getByRole("checkbox", { name: /View/ }));
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await vi.waitFor(() =>
            expect(action).toHaveBeenCalledWith({ permissionIds: ["a"] }),
        );
    });
});
