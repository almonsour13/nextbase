import "server-only";

import { getEmailSender } from "@/server/infrastructure/email";

export type ResetLinkSender = (message: {
    email: string;
    link: string;
}) => Promise<void>;

/**
 * Emails reset links when a provider is configured. Without one, development
 * prints the link and production turns self-service reset off.
 */
export function getResetLinkSender(): ResetLinkSender | null {
    const sendEmail = getEmailSender();
    if (sendEmail)
        return ({ email, link }) =>
            sendEmail({
                to: email,
                subject: "Reset your password",
                text: `Use this link to set a new password. It works once and expires soon.\n\n${link}\n\nIf you did not ask for this, ignore this email.`,
            });

    if (process.env.NODE_ENV !== "development") return null;

    return async ({ email, link }) => {
        // Development only: deliberately bypasses the logger, which must never hold tokens.
        console.info(`\n[dev] Password reset link for ${email}:\n${link}\n`);
    };
}
