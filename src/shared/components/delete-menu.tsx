"use client";

import { MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";

import { ConfirmAction } from "@/shared/components/confirm-action";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import type { FormAction } from "@/shared/lib/action-state";

/** Row menu that keeps Delete out of the way, behind a confirmation. */
export function DeleteMenu({
    name,
    title,
    description,
    action,
}: {
    name: string;
    title: string;
    description: string;
    action: FormAction;
}) {
    const [confirming, setConfirming] = useState(false);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={`Actions for ${name}`}
                    render={
                        <Button
                            variant="ghost"
                            className="size-10 px-0 md:size-8"
                        />
                    }
                >
                    <MoreHorizontal aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                        variant="destructive"
                        className="h-10"
                        onClick={() => setConfirming(true)}
                    >
                        <Trash2 aria-hidden />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <ConfirmAction
                open={confirming}
                onOpenChange={setConfirming}
                action={action}
                label="Delete"
                destructive
                title={title}
                description={description}
            />
        </>
    );
}
