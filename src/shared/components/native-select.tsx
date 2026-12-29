import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

/** A native <select> styled to match the shadcn Input. */
export function NativeSelect({
    className,
    ...props
}: ComponentProps<"select">) {
    return (
        <select
            className={cn(
                "h-10 w-full rounded-lg border border-input bg-background px-2.5 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30",
                className,
            )}
            {...props}
        />
    );
}
