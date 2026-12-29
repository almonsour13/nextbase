import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const variants = {
    default: "bg-muted",
    success: "border-success/30 bg-success/5 text-success",
    destructive: "border-destructive/30 bg-destructive/5 text-destructive",
};

export function Alert({
    variant = "default",
    className,
    ...props
}: ComponentProps<"div"> & { variant?: keyof typeof variants }) {
    return (
        <div
            data-slot="alert"
            role={variant === "destructive" ? "alert" : "status"}
            className={cn(
                "rounded-lg border px-3 py-2 text-sm",
                variants[variant],
                className,
            )}
            {...props}
        />
    );
}
