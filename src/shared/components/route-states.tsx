"use client";

import { useEffect } from "react";

import { Button } from "@/shared/components/ui/button";

/** Body of the error.tsx boundaries. The server logs hold the matching digest. */
export function ErrorState({
    error,
    retry,
}: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div
            role="alert"
            className="mx-auto max-w-md space-y-3 px-6 py-16 text-center"
        >
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">
                Try again. If it keeps happening, contact support
                {error.digest ? ` and quote ${error.digest}` : ""}.
            </p>
            <Button onClick={retry} size="lg" className="px-4">
                Try again
            </Button>
        </div>
    );
}
