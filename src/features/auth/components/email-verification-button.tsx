"use client";

import { useState } from "react";

import { Button } from "@/shared/components/ui/button";
import { apiRequest, ApiError } from "@/shared/lib/api-client";

/** Posts on click, so mail scanners that open links cannot use them up. */
export function EmailVerificationButton({
    path,
    body,
    label,
    success,
}: {
    path: string;
    body?: Record<string, string>;
    label: string;
    success: string;
}) {
    const [state, setState] = useState({ pending: false, message: "" });

    async function submit() {
        setState({ pending: true, message: "" });
        try {
            await apiRequest("POST", path, body);
            setState({ pending: false, message: success });
        } catch (error) {
            setState({
                pending: false,
                message:
                    error instanceof ApiError
                        ? error.message
                        : "Could not reach the server. Try again.",
            });
        }
    }

    return (
        <div className="space-y-2">
            <Button
                size="lg"
                className="w-full"
                disabled={state.pending}
                onClick={() => void submit()}
            >
                {state.pending ? "Please wait..." : label}
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
                {state.message}
            </p>
        </div>
    );
}
