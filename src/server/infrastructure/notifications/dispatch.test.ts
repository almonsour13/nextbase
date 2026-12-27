import { describe, expect, it, vi } from "vitest";

import { dispatchNotification } from "./dispatch";

describe("dispatchNotification", () => {
    it("validates and forwards a notification to the provider", async () => {
        const send = vi
            .fn()
            .mockResolvedValue({ providerMessageId: "message-1" });
        const result = await dispatchNotification(
            { send },
            {
                recipientId: "user-1",
                channel: "email",
                body: "A notification",
            },
        );

        expect(send).toHaveBeenCalledOnce();
        expect(result.providerMessageId).toBe("message-1");
    });

    it("rejects messages without a recipient or body", async () => {
        const send = vi.fn();
        await expect(
            dispatchNotification(
                { send },
                {
                    recipientId: "",
                    channel: "email",
                    body: "Hello",
                },
            ),
        ).rejects.toThrow("A notification recipient and body are required.");
        expect(send).not.toHaveBeenCalled();
    });
});
