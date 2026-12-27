import "server-only";

export type ResetLinkSender = (message: {
    email: string;
    link: string;
}) => Promise<void>;

/**
 * How self-service password reset links reach their owner. Nextbase ships no
 * email provider, so this prints the link to the terminal in development and
 * returns null otherwise, which turns self-service reset off.
 *
 * To enable it in production, return a function that emails `link` to `email`.
 */
export function getResetLinkSender(): ResetLinkSender | null {
    if (process.env.NODE_ENV !== "development") return null;

    return async ({ email, link }) => {
        // Development only: deliberately bypasses the logger, which must never hold tokens.
        console.info(`\n[dev] Password reset link for ${email}:\n${link}\n`);
    };
}
