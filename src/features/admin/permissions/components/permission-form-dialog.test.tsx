// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PermissionFormDialog } from "@/features/admin/permissions/components/permission-form-dialog";

vi.mock("next/navigation", () => ({
    useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

const permission = {
    id: "p1",
    name: "Export",
    key: "reports.export",
    category: "Reports",
    description: null,
};

async function submit(props: Parameters<typeof PermissionFormDialog>[0]) {
    const fetch = vi.fn(async () =>
        Response.json({ success: true, data: null }),
    );
    vi.stubGlobal("fetch", fetch);
    render(
        <QueryClientProvider client={new QueryClient()}>
            <PermissionFormDialog {...props} />
        </QueryClientProvider>,
    );
    fireEvent.click(
        screen.getByRole("button", {
            name: props.permission ? "Edit" : "New permission",
        }),
    );
    for (const [label, value] of [
        ["Name", "View"],
        ["Category", "Reports"],
    ])
        fireEvent.change(await screen.findByLabelText(label), {
            target: { value },
        });
    if (!props.permission)
        fireEvent.change(screen.getByLabelText("Key"), {
            target: { value: "reports.view" },
        });
    fireEvent.click(
        screen.getByRole("button", {
            name: props.permission ? "Save changes" : "Create permission",
        }),
    );
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    return [url, init.method, JSON.parse(init.body as string)];
}

describe("permission form dialog", () => {
    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("creates with POST and closes", async () => {
        expect(await submit({})).toEqual([
            "/api/v1/admin/permissions",
            "POST",
            expect.objectContaining({ key: "reports.view", name: "View" }),
        ]);
    });

    it("edits with PUT, without sending the key", async () => {
        const [url, method, body] = await submit({ permission });
        expect([url, method]).toEqual(["/api/v1/admin/permissions/p1", "PUT"]);
        expect(body).not.toHaveProperty("key");
    });
});
