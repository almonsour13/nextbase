"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

/** The dashboard root only matches exactly; other items also match their sub-pages. */
const isActive = (pathname: string, href: string) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`));

export function NavLinks({
    items,
    label,
    className,
}: {
    items: NavItem[];
    label: string;
    className?: string;
}) {
    const pathname = usePathname();

    return (
        <nav aria-label={label} className={className}>
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    aria-current={
                        isActive(pathname, item.href) ? "page" : undefined
                    }
                    className="block shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}
