// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RoleFormDialog } from "@/features/admin/roles/components/role-form-dialog";

vi.mock("next/navigation", () => ({
    useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

describe("role form dialog", () => {
    it("drops typed values when the page is left", async () => {
        const client = new QueryClient();
        const page = (mode: "visible" | "hidden") => (
            <QueryClientProvider client={client}>
                <Activity mode={mode}>
                    <RoleFormDialog />
                </Activity>
            </QueryClientProvider>
        );
        const { rerender } = render(page("visible"));
        fireEvent.click(screen.getByRole("button", { name: "New role" }));
        fireEvent.input(await screen.findByLabelText("Name"), {
            target: { value: "Draft" },
        });

        rerender(page("hidden"));
        rerender(page("visible"));

        expect(screen.queryByDisplayValue("Draft")).toBeNull();
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("loads the role and keeps its permissions when saved", async () => {
        const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
            Response.json({
                success: true,
                data:
                    init?.method === "GET"
                        ? {
                              id: "r1",
                              name: "Editor",
                              key: "docs.editor",
                              description: null,
                              permissions: [
                                  { permissionId: "cjld2cjxh0000qzrmn831i7rn" },
                              ],
                          }
                        : null,
            }),
        );
        vi.stubGlobal("fetch", fetch);
        render(
            <QueryClientProvider client={new QueryClient()}>
                <RoleFormDialog
                    roleId="r1"
                    permissionGroups={[
                        [
                            "Docs",
                            [
                                {
                                    id: "cjld2cjxh0000qzrmn831i7rn",
                                    name: "Edit",
                                    key: "docs.edit",
                                },
                            ],
                        ],
                    ]}
                />
            </QueryClientProvider>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Edit" }));
        await screen.findByDisplayValue("Editor");
        // Closing and opening again must load the values again.
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        fireEvent.click(screen.getByRole("button", { name: "Edit" }));
        await screen.findByDisplayValue("Editor");
        const saveButton = screen.getByRole<HTMLButtonElement>("button", {
            name: "Save changes",
        });
        // Nothing to save yet, also after unchecking and checking again.
        expect(saveButton.disabled).toBe(true);
        fireEvent.click(screen.getByRole("checkbox", { name: "Edit" }));
        expect(saveButton.disabled).toBe(false);
        fireEvent.click(screen.getByRole("checkbox", { name: "Edit" }));
        expect(saveButton.disabled).toBe(true);
        fireEvent.change(screen.getByLabelText("Description"), {
            target: { value: "Edits documents" },
        });
        fireEvent.click(saveButton);
        await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

        // The save is followed by a refetch, so look the request up by method.
        const [, init] = fetch.mock.calls.find(
            ([, request]) => request?.method === "PUT",
        )!;
        expect(init?.method).toBe("PUT");
        expect(JSON.parse(init?.body as string)).toMatchObject({
            name: "Editor",
            permissionIds: ["cjld2cjxh0000qzrmn831i7rn"],
        });
    });

    it("creates a role with the chosen permissions", async () => {
        const fetch = vi.fn<typeof globalThis.fetch>(async () =>
            Response.json({ success: true, data: null }),
        );
        vi.stubGlobal("fetch", fetch);
        render(
            <QueryClientProvider client={new QueryClient()}>
                <RoleFormDialog
                    permissionGroups={[
                        [
                            "Docs",
                            [
                                {
                                    id: "cjld2cjxh0000qzrmn831i7rn",
                                    name: "Edit",
                                    key: "docs.edit",
                                },
                            ],
                        ],
                    ]}
                />
            </QueryClientProvider>,
        );
        fireEvent.click(screen.getByRole("button", { name: "New role" }));
        fireEvent.change(await screen.findByLabelText("Name"), {
            target: { value: "Editor" },
        });
        fireEvent.change(screen.getByLabelText("Key"), {
            target: { value: "docs.editor" },
        });
        fireEvent.click(screen.getByRole("checkbox", { name: "Edit" }));
        fireEvent.click(screen.getByRole("button", { name: "Create role" }));
        await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());

        const [, init] = fetch.mock.calls[0];
        expect(init?.method).toBe("POST");
        expect(JSON.parse(init?.body as string)).toMatchObject({
            key: "docs.editor",
            permissionIds: ["cjld2cjxh0000qzrmn831i7rn"],
        });
    });

    it("shows schema errors and sends nothing", async () => {
        const fetch = vi.fn();
        vi.stubGlobal("fetch", fetch);
        render(
            <QueryClientProvider client={new QueryClient()}>
                <RoleFormDialog />
            </QueryClientProvider>,
        );
        fireEvent.click(screen.getByRole("button", { name: "New role" }));
        fireEvent.click(
            await screen.findByRole("button", { name: "Create role" }),
        );
        expect((await screen.findAllByRole("alert")).length).toBeGreaterThan(0);
        expect(fetch).not.toHaveBeenCalled();
    });
});
