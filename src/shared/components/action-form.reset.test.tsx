// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";

import { ActionForm, Field } from "./action-form";

const schema = z.object({ name: z.string() });

function Page({ hidden }: { hidden: boolean }) {
    return (
        <Activity mode={hidden ? "hidden" : "visible"}>
            <ActionForm
                schema={schema}
                action={async () => {}}
                submitLabel="Save"
                requireChanges
            >
                <Field label="Name" name="name" defaultValue="Ana" />
            </ActionForm>
        </Activity>
    );
}

describe("ActionForm on a page that was left", () => {
    afterEach(cleanup);

    it("comes back with the saved values and nothing to discard", async () => {
        const { rerender } = render(<Page hidden={false} />);
        fireEvent.input(screen.getByLabelText("Name"), {
            target: { value: "Changed" },
        });
        expect(
            await screen.findByText("You have unsaved changes."),
        ).toBeTruthy();

        rerender(<Page hidden />);
        rerender(<Page hidden={false} />);

        const input = screen.getByLabelText<HTMLInputElement>("Name");
        expect(input.value).toBe("Ana");
        expect(screen.queryByText("You have unsaved changes.")).toBeNull();
    });
});
