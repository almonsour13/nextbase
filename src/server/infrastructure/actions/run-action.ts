import "server-only";

import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";

import type { ActionState } from "@/lib/action-state";
import { AppError } from "@/server/infrastructure/http/errors";
import { describeError, logger } from "@/server/infrastructure/logging/logger";

/**
 * Error handling shared by all form Server Actions. Expected failures become
 * readable messages; unexpected ones are logged with a reference the user can
 * quote, so the log entry is easy to find.
 */
export async function runAction(
    operation: string,
    action: () => Promise<ActionState>,
): Promise<ActionState> {
    try {
        return await action();
    } catch (error) {
        unstable_rethrow(error);

        if (error instanceof ZodError) {
            const fieldErrors: Record<string, string> = {};
            for (const issue of error.issues)
                fieldErrors[issue.path.join(".")] ??= issue.message;
            return {
                ok: false,
                error: "Check the highlighted fields.",
                fieldErrors,
            };
        }

        if (error instanceof AppError) {
            return { ok: false, error: error.message };
        }

        const code =
            error instanceof Error && "code" in error ? error.code : undefined;
        if (code === "P2002")
            return {
                ok: false,
                error: "A record with these details already exists.",
            };
        if (code === "P2025")
            return { ok: false, error: "That record no longer exists." };
        if (code === "P2003")
            return {
                ok: false,
                error: "A related record no longer exists. Refresh and try again.",
            };
        // The pg driver adapter reports serialization failures by message, without a Prisma code.
        if (
            code === "P2034" ||
            (error instanceof Error &&
                error.message === "TransactionWriteConflict")
        ) {
            return {
                ok: false,
                error: "Someone else changed this at the same time. Try again.",
            };
        }

        const reference = randomUUID().slice(0, 8);
        logger.error("Server action failed", {
            operation,
            reference,
            ...describeError(error),
        });
        return {
            ok: false,
            error: `Something went wrong. Reference: ${reference}`,
        };
    }
}
