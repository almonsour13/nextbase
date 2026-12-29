import { afterEach, describe, expect, it, vi } from "vitest";

import { getResetLinkSender } from "@/features/auth/server/reset-sender";
import { getEmailSender } from ".";

const configure = () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "app@example.test");
};
const message = { email: "a@example.test", link: "https://x.test/r" };

describe("email", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it("is off until both variables are set", () => {
        vi.stubEnv("RESEND_API_KEY", "");
        expect(getEmailSender()).toBeNull();
        expect(getResetLinkSender()).toBeNull();
    });

    it("sends the reset link through Resend", async () => {
        configure();
        const fetch = vi.fn().mockResolvedValue(new Response("{}"));
        vi.stubGlobal("fetch", fetch);
        await getResetLinkSender()!(message);
        const body = JSON.parse(fetch.mock.calls[0][1].body);
        expect(body.to).toBe(message.email);
        expect(body.text).toContain(message.link);
    });

    it("reports a failed delivery without the message", async () => {
        configure();
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(new Response("no", { status: 422 })),
        );
        await expect(getResetLinkSender()!(message)).rejects.toThrow(
            "Email delivery failed (422).",
        );
    });
});
