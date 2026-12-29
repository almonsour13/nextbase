import type { ReactNode } from "react";

type EmptyStateProps = {
    title: string;
    description: string;
    action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
    return (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed bg-background px-6 py-10 text-center">
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
                {description}
            </p>
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}
