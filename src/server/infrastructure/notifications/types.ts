export type NotificationChannel = "in_app" | "email" | "sms" | "push";

export type NotificationMessage = {
    recipientId: string;
    channel: NotificationChannel;
    subject?: string;
    body: string;
    metadata?: Record<string, unknown>;
};

export interface NotificationProvider {
    send(message: NotificationMessage): Promise<{ providerMessageId?: string }>;
}
