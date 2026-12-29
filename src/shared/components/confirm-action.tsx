"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import type { FormAction } from "@/shared/lib/action-state";

export type ConfirmActionProps = {
    action: FormAction;
    /** Values sent to the action as form fields. */
    fields?: Record<string, string>;
    label: string;
    title: string;
    description: string;
    destructive?: boolean;
    /** Pass both to open the dialog from elsewhere, without a trigger button. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
};

/** A button that asks for confirmation before running an action. */
export function ConfirmAction({
    action,
    fields,
    label,
    title,
    description,
    destructive,
    open: controlled,
    onOpenChange,
}: ConfirmActionProps) {
    const [own, setOwn] = useState(false);
    const open = controlled ?? own;
    const setOpen = onOpenChange ?? setOwn;
    const [pending, startTransition] = useTransition();
    const variant = destructive ? "destructive" : "outline";

    function confirm() {
        const data = new FormData();
        for (const [key, value] of Object.entries(fields ?? {}))
            data.set(key, value);

        startTransition(async () => {
            // Toasts survive even when the refreshed page removes this button.
            const result = await action(data);
            setOpen(false);
            if (result?.error) toast.error(result.error);
            else if (result?.message) toast.success(result.message);
        });
    }

    return (
        <AlertDialog.Root open={open} onOpenChange={setOpen}>
            {controlled === undefined ? (
                <AlertDialog.Trigger render={<Button variant={variant} />}>
                    {label}
                </AlertDialog.Trigger>
            ) : null}
            <AlertDialog.Portal>
                <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
                <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg">
                    <AlertDialog.Title className="text-base font-semibold">
                        {title}
                    </AlertDialog.Title>
                    <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                        {description}
                    </AlertDialog.Description>
                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <AlertDialog.Close
                            render={
                                <Button variant="outline" />
                            }
                        >
                            Cancel
                        </AlertDialog.Close>
                        <Button
                            variant={variant}
                            disabled={pending}
                            onClick={confirm}
                        >
                            {pending ? "Working..." : label}
                        </Button>
                    </div>
                </AlertDialog.Popup>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
