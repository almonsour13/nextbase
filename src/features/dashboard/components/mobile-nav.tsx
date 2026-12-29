"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { NavLinks, type NavArea } from "@/features/dashboard/components/nav-links";
import { Button } from "@/shared/components/ui/button";

/** Navigation drawer for small screens. */
export function MobileNav({ area, title }: { area: NavArea; title: string }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
                render={<Button variant="ghost" size="icon-lg" />}
                aria-label="Open navigation"
            >
                <Menu aria-hidden />
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
                <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto border-r bg-background p-4">
                    <div className="flex items-center justify-between">
                        <Dialog.Title className="font-semibold">
                            {title}
                        </Dialog.Title>
                        <Dialog.Close
                            render={<Button variant="ghost" size="icon-lg" />}
                            aria-label="Close navigation"
                        >
                            <X aria-hidden />
                        </Dialog.Close>
                    </div>
                    <NavLinks
                        area={area}
                        label="Mobile navigation"
                        onNavigate={() => setOpen(false)}
                    />
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
