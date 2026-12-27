import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

export type AuditEventInput = {
    actorId?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    metadata?: Record<string, unknown>;
};

/**
 * Call after a successful state change. Do not put credentials, tokens,
 * payment details, or other secrets in metadata.
 */
export async function recordAuditEvent(input: AuditEventInput) {
    return prisma.auditEvent.create({
        data: {
            actorId: input.actorId ?? null,
            action: input.action,
            resourceType: input.resourceType,
            resourceId: input.resourceId ?? null,
            metadata:
                input.metadata === undefined
                    ? undefined
                    : (JSON.parse(
                          JSON.stringify(input.metadata),
                      ) as Prisma.InputJsonObject),
        },
    });
}
