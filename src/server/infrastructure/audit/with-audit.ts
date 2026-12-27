import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";

type AuditEntry = {
    actorId: string;
    action: string;
    resourceType: string;
    resourceId: string | null;
    metadata?: Prisma.InputJsonObject;
};

/** Runs a change and records its audit event in one transaction. */
export function withAudit<T>(
    entry: AuditEntry,
    operation: (transaction: Prisma.TransactionClient) => Promise<T>,
) {
    return prisma.$transaction(async (transaction) => {
        const result = await operation(transaction);
        await transaction.auditEvent.create({ data: entry });
        return result;
    });
}
