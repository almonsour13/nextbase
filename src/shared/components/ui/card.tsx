import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

export function Card({ className, ...props }: ComponentProps<"section">) {
    return (
        <section
            data-slot="card"
            className={cn(
                "space-y-4 rounded-xl border bg-card p-4 text-card-foreground shadow-xs sm:p-6",
                className,
            )}
            {...props}
        />
    );
}
