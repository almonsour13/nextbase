import "server-only";

import type { EmailSender } from "./email-sender";

export const createResendSender =
    (apiKey: string, from: string): EmailSender =>
    async ({ to, subject, text }) => {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ from, to, subject, text }),
            signal: AbortSignal.timeout(10_000),
        });
        // The status only: the response or message could hold private data.
        if (!response.ok)
            throw new Error(`Email delivery failed (${response.status}).`);
    };
