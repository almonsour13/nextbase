"use client";

import { Button } from "@/shared/components/ui/button";
import { ApiError } from "@/shared/lib/api-client";

export function QueryError({
    error,
    retry,
}: {
    error: Error;
    retry: () => void;
}) {
    const denied = error instanceof ApiError && error.status === 403;

    return (
        <div
            role="alert"
            className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm"
        >
            <p>
                {denied
                    ? "Access denied. You do not have permission to view this."
                    : "Could not load the latest data."}
            </p>
            {denied ? null : (
                <Button variant="outline" onClick={retry} className="h-9 px-3">
                    Try again
                </Button>
            )}
        </div>
    );
}
