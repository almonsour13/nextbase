import Link from "next/link";
import type { ReactNode } from "react";

import { appConfig } from "@/config/app";
import { AccountMenu } from "@/features/dashboard/components/account-menu";
import { MobileNav } from "@/features/dashboard/components/mobile-nav";
import { QuickJump } from "@/features/dashboard/components/quick-jump";
import {
    NavLinks,
    type NavArea,
} from "@/features/dashboard/components/nav-links";

type DashboardShellProps = {
    children: ReactNode;
    area: NavArea;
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
    const account = {
        name: userName?.trim() || userEmail || "Account",
        email: userEmail || "Signed in",
        accountHref: area === "admin" ? "/admin/account" : "/dashboard/account",
    };
    const sectionName = area === "admin" ? "Administration" : "Workspace";
    const home = area === "admin" ? "/admin/dashboard" : "/dashboard";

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
                <div className="flex-1 overflow-y-auto p-4">
                    {area === "admin" ? (
                        <div className="mb-4 grid">
                            <QuickJump shortcut />
                        </div>
                    ) : null}
                    <NavLinks area={area} label={`${sectionName} navigation`} />
                </div>
                <div className="border-t p-2">
                    <AccountMenu {...account} />
                </div>
            </aside>

            <div className="min-h-screen lg:pl-64">
                <header className="sticky top-0 z-10 flex h-14 items-center gap-1 border-b bg-background px-2 lg:hidden">
                    <MobileNav area={area} title={appConfig.name} />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {sectionName}
                    </span>
                    {area === "admin" ? <QuickJump compact /> : null}
                    <AccountMenu {...account} compact />
                </header>
                <main
                    id="content"
                    className="mx-auto w-full max-w-7xl p-4 lg:p-8"
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
