import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma/client";
import { getJobHandler } from "./registry";

export async function enqueueJob(
    name: string,
    payload: Prisma.InputJsonValue,
    options?: { runAt?: Date; maxAttempts?: number },
) {
    if (!name.trim()) throw new Error("A job name is required.");
    const maxAttempts = options?.maxAttempts ?? 5;
    if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 20) {
        throw new Error("maxAttempts must be an integer between 1 and 20.");
    }
    return prisma.backgroundJob.create({
        data: {
            name,
            payload,
            runAt: options?.runAt ?? new Date(),
            maxAttempts,
        },
    });
}

async function claimNextJob() {
    const now = new Date();
    const candidate = await prisma.backgroundJob.findFirst({
        where: {
            status: "PENDING",
            runAt: { lte: now },
        },
        orderBy: [{ runAt: "asc" }, { createdAt: "asc" }],
    });
    if (!candidate) return null;

    const claimed = await prisma.backgroundJob.updateMany({
        where: { id: candidate.id, status: "PENDING" },
        data: { status: "RUNNING", lockedAt: now, attempts: { increment: 1 } },
    });
    if (claimed.count !== 1) return null;

    return prisma.backgroundJob.findUnique({ where: { id: candidate.id } });
}

/**
 * Execute at most one due job. Run this from a dedicated worker process.
 * A production worker should additionally reclaim expired RUNNING leases.
 */
export async function processNextJob() {
    const job = await claimNextJob();
    if (!job) return { processed: false as const };

    const definition = getJobHandler(job.name);
    if (!definition) {
        await prisma.backgroundJob.update({
            where: { id: job.id },
            data: {
                status: "FAILED",
                lastError: "No handler is registered for this job.",
            },
        });
        return { processed: true as const, succeeded: false as const };
    }

    try {
        await definition.handler(job.payload, {
            jobId: job.id,
            attempt: job.attempts,
        });
        await prisma.backgroundJob.update({
            where: { id: job.id },
            data: {
                status: "COMPLETED",
                completedAt: new Date(),
                lockedAt: null,
                lastError: null,
            },
        });
        return { processed: true as const, succeeded: true as const };
    } catch (error) {
        const maxAttempts = Math.min(
            job.maxAttempts,
            definition.maxAttempts ?? job.maxAttempts,
        );
        const failedPermanently = job.attempts >= maxAttempts;
        const delayMs = Math.min(
            60_000 * 2 ** Math.max(job.attempts - 1, 0),
            3_600_000,
        );
        await prisma.backgroundJob.update({
            where: { id: job.id },
            data: {
                status: failedPermanently ? "FAILED" : "PENDING",
                runAt: failedPermanently
                    ? job.runAt
                    : new Date(Date.now() + delayMs),
                lockedAt: null,
                lastError: error instanceof Error ? error.name : "UnknownError",
            },
        });
        return { processed: true as const, succeeded: false as const };
    }
}
