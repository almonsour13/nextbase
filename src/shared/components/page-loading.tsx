import { Skeleton } from "@/shared/components/ui/skeleton";

const shapes = {
    table: ["h-10 max-w-sm", "h-10", "h-14", "h-14", "h-14", "h-14"],
    form: ["h-4 w-20", "h-10", "h-4 w-20", "h-10", "h-10 w-32"],
    cards: ["h-28", "h-28", "h-28", "h-28"],
};

export function PageLoading({
    variant = "table",
    header = false,
}: {
    variant?: keyof typeof shapes;
    /** Also stand in for the page title, for route-level loading. */
    header?: boolean;
}) {
    return (
        <div role="status" aria-label="Loading" className="space-y-6">
            {header ? <Skeleton className="h-8 w-48" /> : null}
            <div
                className={
                    variant === "cards"
                        ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                        : variant === "form"
                          ? "max-w-[640px] space-y-2"
                          : "space-y-2"
                }
            >
                {shapes[variant].map((shape, index) => (
                    <Skeleton key={index} className={shape} />
                ))}
            </div>
        </div>
    );
}
