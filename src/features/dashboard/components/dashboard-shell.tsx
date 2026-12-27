import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/shared/components/ui/button";
import { appConfig } from "@/config/app";
import { signOutAction } from "@/features/auth/actions";
import {
    NavLinks,
    type NavItem,
} from "@/features/dashboard/components/nav-links";

// Add a page to the sidebar by adding it to one of these lists.
const navigation: Record<"dashboard" | "admin", NavItem[]> = {
    dashboard: [
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/account", label: "My account" },
    ],
    admin: [
        { href: "/admin/dashboard", label: "Dashboard" },
        { href: "/admin/users", label: "Users" },
        { href: "/admin/admins", label: "Administrators" },
        { href: "/admin/roles", label: "Roles" },
        { href: "/admin/permissions", label: "Permissions" },
        { href: "/admin/account", label: "My account" },
    ],
};

type DashboardShellProps = {
    children: ReactNode;
    area: keyof typeof navigation;
    userName: string | null;
    userEmail: string | null;
};

/** Sidebar layout shared by the dashboard and the admin area. */
export function DashboardShell({
    children,
    area,
    userName,
    userEmail,
}: DashboardShellProps) {
    const displayName = userName?.trim() || userEmail || "Account";
    const sectionName = area === "admin" ? "Administration" : "Workspace";
    const items = navigation[area];
    const home = items[0].href;

    return (
        <div className="min-h-screen bg-muted/30">
            <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
            >
                Skip to content
            </a>
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-background lg:flex">
                <div className="flex h-16 items-center border-b px-6">
                    <Link href={home} className="font-semibold tracking-tight">
                        {appConfig.name}
                    </Link>
                </div>
                <div className="flex-1 overflow-y-auto px-3 py-6">
                    <NavLinks
                        items={items}
                        label={`${sectionName} navigation`}
                        className="space-y-1"
                    />
                </div>
                <div className="space-y-3 border-t p-4">
                    <div className="min-w-0 px-3">
                        <p className="truncate text-sm font-medium">
                            {displayName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                            {userEmail || "Signed in"}
                        </p>
                    </div>
                    <form action={signOutAction}>
                        <Button
                            type="submit"
                            variant="ghost"
                            className="h-9 w-full justify-start px-3"
                        >
                            Sign out
                        </Button>
                    </form>
                </div>
            </aside>

            <div className="min-h-screen lg:pl-64">
                <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
                    <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
                        <span className="text-sm font-medium">
                            {sectionName}
                        </span>
                        <form action={signOutAction} className="lg:hidden">
                            <Button
                                type="submit"
                                variant="outline"
                                className="h-9 px-3"
                            >
                                Sign out
                            </Button>
                        </form>
                    </div>
                    <NavLinks
                        items={items}
                        label="Mobile navigation"
                        className="flex gap-1 overflow-x-auto border-t px-4 py-2 lg:hidden"
                    />
                </header>
                <main
                    id="content"
                    className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8"
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
