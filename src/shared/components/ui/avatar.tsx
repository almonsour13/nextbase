import { cn } from "@/shared/lib/utils";

/** Initial-letter avatar. Decorative: the name is shown next to it. */
export function Avatar({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return (
        <span
            data-slot="avatar"
            aria-hidden
            className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium",
                className,
            )}
        >
            {name.charAt(0).toUpperCase()}
        </span>
    );
}
