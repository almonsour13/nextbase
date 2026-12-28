// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ActionForm, CheckboxOption, Field, HiddenField } from "./action-form";

const schema = z.object({
    token: z.string(),
    name: z.string().trim().min(2, "Too short."),
    ids: z.array(z.string()),
});

function setup() {
    const action = vi.fn(async () => ({ ok: true }));
    render(
        <ActionForm
            schema={schema}
            action={action}
            defaultValues={{ ids: [] }}
            submitLabel="Save"
        >
            <HiddenField name="token" value="t1" />
            <Field label="Name" name="name" defaultValue="Ana" />
            <label>
                <CheckboxOption name="ids" value="a" />
                Only box
            </label>
        </ActionForm>,
    );
    const save = () =>
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
    return { action, save };
}

describe("ActionForm", () => {
    afterEach(cleanup);

    it("submits defaults, hidden values and a list from one checkbox", async () => {
        const { action, save } = setup();
        fireEvent.click(screen.getByLabelText("Only box"));
        save();
        await vi.waitFor(() =>
            expect(action).toHaveBeenCalledWith({
                token: "t1",
                name: "Ana",
                ids: ["a"],
            }),
        );
    });

    it("shows the schema message and does not submit", async () => {
        const { action, save } = setup();
        fireEvent.change(screen.getByLabelText("Name"), {
            target: { value: "A" },
        });
        save();
        expect(await screen.findByText("Too short.")).toBeTruthy();
        expect(action).not.toHaveBeenCalled();
    });

    it("enables an edit form only while it has unsaved changes", async () => {
        const action = vi.fn(async () => ({ ok: true }));
        render(
            <ActionForm
                schema={z.object({ name: z.string() })}
                action={action}
                submitLabel="Save"
                requireChanges
            >
                <Field label="Name" name="name" defaultValue="Ana" />
            </ActionForm>,
        );
        const button = screen.getByRole<HTMLButtonElement>("button", {
            name: "Save",
        });
        expect(button.disabled).toBe(true);
        fireEvent.change(screen.getByLabelText("Name"), {
            target: { value: "Bea" },
        });
        expect(button.disabled).toBe(false);
        fireEvent.click(button);
        await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
        await vi.waitFor(() => expect(button.disabled).toBe(true));
    });
});
