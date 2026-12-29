import { cn } from "@/shared/lib/utils";

const styles = {
    ACTIVE: ["Active", "border-success/30 bg-success/5 text-success"],
    INACTIVE: ["Inactive", "border-warning/30 bg-warning/5 text-warning"],
    SUSPENDED: [
        "Suspended",
        "border-destructive/30 bg-destructive/5 text-destructive",
    ],
} as const;

export function StatusBadge({ status }: { status: keyof typeof styles }) {
    const [label, className] = styles[status];
    return (
        <span
            className={cn(
                "inline-block rounded-md border px-2 py-0.5 text-xs font-medium",
                className,
            )}
        >
            {label}
        </span>
    );
}
