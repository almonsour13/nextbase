import type { Metadata } from "next";
import Link from "next/link";

import { listActivity } from "@/features/admin/activity/server/activity.service";
import { PageHeader } from "@/shared/components/page-header";
import { requireAdminPage } from "@/server/infrastructure/authorization/guards";

export const instant = false;
export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage({
    searchParams,
}: PageProps<"/admin/activity">) {
    await requireAdminPage();
    const page = Math.min(
        10_000,
        Math.max(1, Math.trunc(Number((await searchParams).page)) || 1),
    );
    const { events, totalPages } = await listActivity(page);

    return (
        <div className="space-y-6">
            <PageHeader title="Activity" description="Who changed what." />
            {events.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No activity yet.
                </p>
            ) : (
                <ul className="divide-y rounded-lg border bg-card">
                    {events.map((event) => (
                        <li key={event.id} className="p-4 text-sm">
                            <p className="font-medium">
                                {event.action.replace(/[._]/g, " ")}
                            </p>
                            <p className="text-xs break-words text-muted-foreground">
                                {event.actor?.name ||
                                    event.actor?.email ||
                                    "Unknown user"}
                                {", "}
                                <time dateTime={event.createdAt.toISOString()}>
                                    {event.createdAt
                                        .toISOString()
                                        .slice(0, 16)
                                        .replace("T", " ")}{" "}
                                    UTC
                                </time>
                            </p>
                        </li>
                    ))}
                </ul>
            )}
            <nav
                aria-label="Pagination"
                className="flex gap-4 text-sm font-medium"
            >
                {page > 1 ? (
                    <Link href={`/admin/activity?page=${page - 1}`}>Newer</Link>
                ) : null}
                {page < totalPages ? (
                    <Link href={`/admin/activity?page=${page + 1}`}>Older</Link>
                ) : null}
            </nav>
        </div>
    );
}
