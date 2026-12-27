import type { ReactNode } from "react";

type SectionHeadingProps = {
    title: string;
    description?: string;
    actions?: ReactNode;
};

export function SectionHeading({
    title,
    description,
    actions,
}: SectionHeadingProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
                <h2 className="text-base font-semibold tracking-tight">
                    {title}
                </h2>
                {description ? (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
    );
}
