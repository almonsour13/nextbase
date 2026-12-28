import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type PageHeaderProps = {
    title: string;
    description?: string;
    eyebrow?: string;
    actions?: ReactNode;
    /** Link to the parent list, shown above a detail page title. */
    back?: { href: string; label: string };
};

export function PageHeader({
    title,
    description,
    eyebrow,
    actions,
    back,
}: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 space-y-1.5">
                {back ? (
                    <Link
                        href={back.href}
                        className="mb-2 inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        {back.label}
                    </Link>
                ) : null}
                {eyebrow ? (
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {eyebrow}
                    </p>
                ) : null}
                <h1 className="text-2xl font-semibold tracking-tight break-words sm:text-3xl">
                    {title}
                </h1>
                {description ? (
                    <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </header>
    );
}
