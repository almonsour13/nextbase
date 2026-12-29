export type EmailMessage = { to: string; subject: string; text: string };

/** What the application needs from any email provider. */
export type EmailSender = (message: EmailMessage) => Promise<void>;
