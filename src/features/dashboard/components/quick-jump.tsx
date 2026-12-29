"use client";

import { useCan } from "@/shared/components/access";
import type { SystemPermission } from "@/shared/lib/permissions";
import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { navigation } from "@/features/dashboard/components/nav-links";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

type Destination = { href: string; label: string; needs: SystemPermission[] };

const destinations: Destination[] = [
    ...navigation.admin.flatMap(({ items }) =>
        items.map((item) => ({
            href: item.href,
            label: item.label,
            needs:
                "permission" in item
                    ? [item.permission as SystemPermission]
                    : [],
        })),
    ),
    {
        href: "/admin/users/new",
        label: "Add user",
        needs: ["users.view", "users.manage"],
    },
    {
        href: "/admin/roles?new=1",
        label: "New role",
        needs: ["roles.view", "roles.manage"],
    },
    { href: "/admin/account", label: "My account", needs: [] },
];

/** Finds an admin page or action by name. Ctrl/Cmd+K opens it. */
export function QuickJump({
    shortcut = false,
    compact = false,
}: {
    shortcut?: boolean;
    /** Icon only, for the narrow mobile header. */
    compact?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const needle = query.trim().toLowerCase();
    const can = useCan();
    const matches = destinations.filter(
        ({ label, needs }) =>
            can(...needs) && label.toLowerCase().includes(needle),
    );

    function change(next: boolean) {
        setOpen(next);
        setQuery("");
    }

    useEffect(() => {
        if (!shortcut) return;
        function onKeyDown(event: KeyboardEvent) {
            if (!(event.metaKey || event.ctrlKey)) return;
            if (event.key.toLowerCase() !== "k") return;
            event.preventDefault();
            setOpen(true);
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [shortcut]);

    return (
        <Dialog.Root open={open} onOpenChange={change}>
            <Dialog.Trigger
                render={
                    <Button
                        variant="outline"
                        className={
                            compact ? "size-10 px-0" : "justify-start gap-2"
                        }
                    />
                }
            >
                <Search aria-hidden className="size-4" />
                <span className={compact ? "sr-only" : undefined}>Jump to</span>
                {shortcut ? (
                    <kbd className="ml-auto text-xs text-muted-foreground">
                        Ctrl/⌘ K
                    </kbd>
                ) : null}
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
                <Dialog.Popup className="fixed top-[10dvh] left-1/2 z-50 max-h-[80dvh] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 overflow-y-auto rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg">
                    <Dialog.Title className="mb-2 text-base font-semibold">
                        Jump to
                    </Dialog.Title>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            // A real click keeps the unsaved changes guard.
                            event.currentTarget.parentElement
                                ?.querySelector<HTMLAnchorElement>("li a")
                                ?.click();
                        }}
                    >
                        <Input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Type a page or action"
                            aria-label="Search pages and actions"
                        />
                    </form>
                    <ul className="mt-2">
                        {matches.map(({ href, label }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    onClick={() => change(false)}
                                    className="block rounded-lg px-2 py-2 text-sm hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {matches.length === 0 ? (
                        <p className="p-2 text-sm text-muted-foreground">
                            No matching page or action.
                        </p>
                    ) : null}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
