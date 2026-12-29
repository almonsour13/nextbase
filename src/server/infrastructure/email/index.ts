import "server-only";

import { createResendSender } from "./resend";

export type { EmailMessage, EmailSender } from "./email-sender";

/** Null when email is not configured. Change the provider here. */
export function getEmailSender() {
    const { RESEND_API_KEY, EMAIL_FROM } = process.env;
    return RESEND_API_KEY && EMAIL_FROM
        ? createResendSender(RESEND_API_KEY, EMAIL_FROM)
        : null;
}
