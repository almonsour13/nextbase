import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";
import type { NotificationMessage } from "./types";

export async function createInAppNotification(
    message: Omit<NotificationMessage, "channel">,
) {
    return prisma.notification.create({
        data: {
            recipientId: message.recipientId,
            channel: "in_app",
            subject: message.subject,
            body: message.body,
            status: "SENT",
            sentAt: new Date(),
            metadata:
                message.metadata === undefined
                    ? undefined
                    : (JSON.parse(
                          JSON.stringify(message.metadata),
                      ) as Prisma.InputJsonObject),
        },
    });
}

export async function listNotifications(recipientId: string, limit = 20) {
    const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 100);
    return prisma.notification.findMany({
        where: { recipientId, channel: "in_app" },
        orderBy: { createdAt: "desc" },
        take: safeLimit,
    });
}
