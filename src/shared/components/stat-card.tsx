import Link from "next/link";
import type { ReactNode } from "react";

type StatCardProps = {
    label: string;
    value: string | number;
    description?: string;
    icon?: ReactNode;
    /** Makes the whole card a link. */
    href?: string;
};

export function StatCard({
    label,
    value,
    description,
    icon,
    href,
}: StatCardProps) {
    return (
        <article className="relative h-full rounded-xl border bg-card p-4 shadow-xs focus-within:ring-3 focus-within:ring-ring/50 has-[a]:hover:bg-muted/50">
            {href ? (
                <Link href={href} className="absolute inset-0 rounded-xl">
                    <span className="sr-only">View {label}</span>
                </Link>
            ) : null}
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                    {label}
                </p>
                {icon ? (
                    <span className="text-muted-foreground" aria-hidden="true">
                        {icon}
                    </span>
                ) : null}
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">
                {value}
            </p>
            {description ? (
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {description}
                </p>
            ) : null}
        </article>
    );
}
