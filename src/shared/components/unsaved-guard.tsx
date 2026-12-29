"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/shared/components/ui/button";

export function DiscardDialog({
    open,
    onKeep,
    onDiscard,
}: {
    open: boolean;
    onKeep: () => void;
    onDiscard: () => void;
}) {
    return (
        <AlertDialog.Root
            open={open}
            onOpenChange={(next) => {
                if (!next) onKeep();
            }}
        >
            <AlertDialog.Portal>
                <AlertDialog.Backdrop className="fixed inset-0 z-[60] bg-black/40" />
                <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-[61] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg">
                    <AlertDialog.Title className="text-base font-semibold">
                        Discard unsaved changes?
                    </AlertDialog.Title>
                    <AlertDialog.Description className="text-sm text-muted-foreground">
                        Your edits have not been saved.
                    </AlertDialog.Description>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="outline" onClick={onKeep}>
                            Continue editing
                        </Button>
                        <Button variant="destructive" onClick={onDiscard}>
                            Discard changes
                        </Button>
                    </div>
                </AlertDialog.Popup>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}

/** Asks before leaving a page with unsaved edits, by link, reload or close. */
export function UnsavedGuard({ dirty }: { dirty: boolean }) {
    const [target, setTarget] = useState<HTMLAnchorElement | null>(null);
    // The link being replayed after "Discard changes".
    const allowed = useRef<Element | null>(null);

    useEffect(() => {
        if (!dirty) return;
        const unload = (event: BeforeUnloadEvent) => event.preventDefault();
        const click = (event: MouseEvent) => {
            const link = (event.target as Element).closest?.("a[href]");
            if (
                !(link instanceof HTMLAnchorElement) ||
                link.target === "_blank" ||
                link.getAttribute("href")?.startsWith("#") ||
                link === allowed.current ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey
            )
                return;
            event.preventDefault();
            event.stopPropagation();
            setTarget(link);
        };
        window.addEventListener("beforeunload", unload);
        document.addEventListener("click", click, true);
        return () => {
            window.removeEventListener("beforeunload", unload);
            document.removeEventListener("click", click, true);
        };
    }, [dirty]);

    return (
        <DiscardDialog
            open={target !== null}
            onKeep={() => setTarget(null)}
            onDiscard={() => {
                allowed.current = target;
                target?.click();
                allowed.current = null;
                setTarget(null);
            }}
        />
    );
}
