import type { NotificationMessage, NotificationProvider } from "./types";

export async function dispatchNotification(
    provider: NotificationProvider,
    message: NotificationMessage,
) {
    if (!message.recipientId.trim() || !message.body.trim()) {
        throw new Error("A notification recipient and body are required.");
    }
    return provider.send(message);
}
