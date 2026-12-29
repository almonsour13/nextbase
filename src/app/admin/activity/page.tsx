import type { Metadata } from "next";
import Link from "next/link";

import {
    activityAreas,
    activityLabel,
    findActivityArea,
} from "@/features/admin/activity/activity-labels";
import { listActivity } from "@/features/admin/activity/server/activity.service";
import { formatDateTime } from "@/shared/lib/format";
import { buttonVariants } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHeader } from "@/shared/components/page-header";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

export const instant = false;
export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage({
    searchParams,
}: PageProps<"/admin/activity">) {
    await requireAdminPage("activity.view");
    const params = await searchParams;
    const area = findActivityArea(params.area);
    const href = (target: number) =>
        `/admin/activity?page=${target}${area ? `&area=${area.value}` : ""}`;
    const page = Math.min(
        10_000,
        Math.max(1, Math.trunc(Number(params.page)) || 1),
    );
    const { events, totalPages } = await listActivity(page, area?.value);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Activity"
                description="A history of administrative and security changes, newest first."
            />
            <nav aria-label="Filter by area" className="flex flex-wrap gap-2">
                {[{ value: undefined, label: "All" }, ...activityAreas].map(
                    ({ value, label }) => (
                        <Link
                            key={label}
                            href={
                                value
                                    ? `/admin/activity?area=${value}`
                                    : "/admin/activity"
                            }
                            aria-current={
                                area?.value === value ? "true" : undefined
                            }
                            className={buttonVariants({
                                variant:
                                    area?.value === value
                                        ? "default"
                                        : "outline",
                            })}
                        >
                            {label}
                        </Link>
                    ),
                )}
            </nav>
            {events.length === 0 ? (
                <EmptyState
                    title="No activity to show"
                    description={
                        area
                            ? "Nothing here for this filter. Choose All to see every change."
                            : "Changes to accounts, roles and permissions are recorded here."
                    }
                />
            ) : (
                <ul className="divide-y rounded-lg border bg-card">
                    {events.map((event) => (
                        <li key={event.id} className="p-4 text-sm">
                            <p className="font-medium">
                                {activityLabel(event.action)}
                            </p>
                            <p className="text-xs break-words text-muted-foreground">
                                {event.actor?.name ||
                                    event.actor?.email ||
                                    "Unknown user"}
                                {", "}
                                <time dateTime={event.createdAt.toISOString()}>
                                    {formatDateTime(event.createdAt)}
                                </time>
                            </p>
                        </li>
                    ))}
                </ul>
            )}
            <nav aria-label="Pagination" className="flex gap-2">
                {page > 1 ? (
                    <Link
                        href={href(page - 1)}
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Newer
                    </Link>
                ) : null}
                {page < totalPages ? (
                    <Link
                        href={href(page + 1)}
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Older
                    </Link>
                ) : null}
            </nav>
        </div>
    );
}
