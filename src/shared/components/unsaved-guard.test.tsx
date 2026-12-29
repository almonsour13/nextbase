// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UnsavedGuard } from "./unsaved-guard";

describe("UnsavedGuard", () => {
    afterEach(cleanup);

    it.each([
        [true, 0],
        [false, 1],
    ])("dirty=%s lets %s navigation through at first", (dirty, followed) => {
        const follow = vi.fn((event: React.MouseEvent) => event.preventDefault());
        render(
            <>
                <a href="/elsewhere" onClick={follow}>
                    Leave
                </a>
                <UnsavedGuard dirty={dirty} />
            </>,
        );
        fireEvent.click(screen.getByRole("link", { name: "Leave" }));
        expect(follow).toHaveBeenCalledTimes(followed);

        if (!dirty) return;
        fireEvent.click(
            screen.getByRole("button", { name: "Discard changes" }),
        );
        expect(follow).toHaveBeenCalledOnce();
    });
});
