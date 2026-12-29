"use client";

import { useCan } from "@/shared/components/access";
import type { SystemPermission } from "@/shared/lib/permissions";
import {
    Activity,
    KeyRound,
    LayoutDashboard,
    ShieldCheck,
    UserCog,
    Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const navigation = {
    dashboard: [
        {
            group: "Overview",
            items: [
                {
                    href: "/dashboard",
                    label: "Dashboard",
                    icon: LayoutDashboard,
                },
            ],
        },
    ],
    admin: [
        {
            group: "Overview",
            items: [
                {
                    href: "/admin/dashboard",
                    label: "Dashboard",
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            group: "People",
            items: [
                { href: "/admin/users", permission: "users.view" as const, label: "Users", icon: Users },
                {
                    href: "/admin/admins", permission: "admins.view" as const,
                    label: "Administrators",
                    icon: UserCog,
                },
            ],
        },
        {
            group: "Access",
            items: [
                { href: "/admin/roles", permission: "roles.view" as const, label: "Roles", icon: ShieldCheck },
                {
                    href: "/admin/permissions", permission: "permissions.view" as const,
                    label: "Permissions",
                    icon: KeyRound,
                },
            ],
        },
        {
            group: "System",
            items: [
                { href: "/admin/activity", permission: "activity.view" as const, label: "Activity", icon: Activity },
            ],
        },
    ],
};

export type NavArea = keyof typeof navigation;

/** The dashboard root only matches exactly; other items also match their sub-pages. */
const isActive = (pathname: string, href: string) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`));

export function NavLinks({
    area,
    label,
    onNavigate,
}: {
    area: NavArea;
    label: string;
    onNavigate?: () => void;
}) {
    const pathname = usePathname();
    const can = useCan();
    const groups = navigation[area]
        .map(({ group, items }) => ({
            group,
            items: items.filter((item) => !("permission" in item) || can(item.permission as SystemPermission)),
        }))
        .filter(({ items }) => items.length > 0);

    return (
        <nav aria-label={label} className="space-y-4">
            {groups.map(({ group, items }) => (
                <div key={group} className="space-y-1">
                    <p className="px-2 text-xs font-medium text-muted-foreground">
                        {group}
                    </p>
                    {items.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            onClick={onNavigate}
                            aria-current={
                                isActive(pathname, href) ? "page" : undefined
                            }
                            className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground"
                        >
                            <Icon className="size-4" aria-hidden />
                            {label}
                        </Link>
                    ))}
                </div>
            ))}
        </nav>
    );
}
