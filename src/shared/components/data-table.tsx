import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

export type Column<Row> = {
    header: string;
    /** Replaces the header text, e.g. with a sort button. */
    headerContent?: ReactNode;
    sorted?: "ascending" | "descending";
    cell: (row: Row) => ReactNode;
    /** Applied to the header and cells, e.g. "hidden md:table-cell". */
    className?: string;
};

type DataTableProps<Row> = {
    caption: string;
    columns: Column<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
    empty: ReactNode;
};

export function DataTable<Row>({
    caption,
    columns,
    rows,
    rowKey,
    empty,
}: DataTableProps<Row>) {
    if (rows.length === 0) return <>{empty}</>;

    return (
        <div
            className="overflow-x-auto rounded-xl border bg-card shadow-xs"
            role="region"
            aria-label={caption}
            tabIndex={0}
        >
            <table className="w-full text-left text-sm">
                <caption className="sr-only">{caption}</caption>
                <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.header}
                                scope="col"
                                aria-sort={column.sorted}
                                className={cn(
                                    "px-4 py-3 font-medium whitespace-nowrap",
                                    column.className,
                                )}
                            >
                                {column.headerContent ?? column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rows.map((row) => (
                        <tr
                            key={rowKey(row)}
                            className="transition-colors hover:bg-muted/40"
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.header}
                                    className={cn(
                                        "px-4 py-3 align-middle whitespace-nowrap",
                                        column.className,
                                    )}
                                >
                                    {column.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
