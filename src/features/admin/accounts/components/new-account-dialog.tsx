"use client";

import { useLayoutEffect, useState } from "react";
import { DiscardDialog } from "@/shared/components/unsaved-guard";

import { CreateAccountForm } from "@/features/admin/accounts/components/account-actions";
import { NewAccountFields } from "@/features/admin/accounts/components/new-account-fields";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/shared/components/ui/dialog";

export function NewAccountDialog({
    role,
    label,
}: {
    role: AccountRole;
    label: string;
}) {
    const [open, setOpen] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [discarding, setDiscarding] = useState(false);

    function close() {
        setDiscarding(false);
        setDirty(false);
        setOpen(false);
    }

    // Leaving the page (for example after creating) must not keep it open.
    useLayoutEffect(() => () => close(), []);

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (next) setOpen(true);
                else if (dirty) setDiscarding(true);
                else close();
            }}
        >
            <DialogTrigger render={<Button />}>{label}</DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{label}</DialogTitle>
                    <DialogDescription>
                        Set a temporary password and share it securely.
                    </DialogDescription>
                </DialogHeader>
                <CreateAccountForm
                    submitLabel="Create account"
                    pendingLabel="Creating..."
                    onDirtyChange={setDirty}
                >
                    <NewAccountFields role={role} />
                </CreateAccountForm>
            </DialogContent>
            <DiscardDialog
                open={discarding}
                onKeep={() => setDiscarding(false)}
                onDiscard={close}
            />
        </Dialog>
    );
}
