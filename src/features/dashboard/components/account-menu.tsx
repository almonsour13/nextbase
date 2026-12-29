"use client";

import { Avatar } from "@/shared/components/ui/avatar";

import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { startTransition } from "react";

import { signOutAction } from "@/features/auth/actions";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { getQueryClient } from "@/shared/lib/query-client";

type AccountMenuProps = {
    name: string;
    email: string;
    accountHref: string;
    /** Show only the initial, for narrow headers. */
    compact?: boolean;
};

export function AccountMenu({
    name,
    email,
    accountHref,
    compact,
}: AccountMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Account menu"
                render={
                    <Button
                        variant="ghost"
                        className={
                            compact
                                ? "size-10 px-0"
                                : "w-full justify-start px-2"
                        }
                    />
                }
            >
                <Avatar name={name} />
                {compact ? null : <span className="truncate">{name}</span>}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="truncate">
                        {email}
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="h-10"
                    render={<Link href={accountHref} />}
                >
                    <UserRound aria-hidden />
                    My account
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="h-10"
                    onClick={() => {
                        getQueryClient().clear();
                        startTransition(() => signOutAction());
                    }}
                >
                    <LogOut aria-hidden />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
