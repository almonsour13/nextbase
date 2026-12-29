import { cn } from "@/shared/lib/utils";

export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            data-slot="skeleton"
            className={cn(
                "animate-pulse rounded-lg bg-muted motion-reduce:animate-none",
                className,
            )}
        />
    );
}
