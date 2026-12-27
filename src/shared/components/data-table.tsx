import type { ReactNode } from "react";

export type Column<Row> = { header: string; cell: (row: Row) => ReactNode };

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
            className="overflow-x-auto rounded-lg border bg-background"
            role="region"
            aria-label={caption}
            tabIndex={0}
        >
            <table className="w-full text-left text-sm">
                <caption className="sr-only">{caption}</caption>
                <thead className="border-b text-muted-foreground">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.header}
                                scope="col"
                                className="px-4 py-3 font-medium whitespace-nowrap"
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rows.map((row) => (
                        <tr key={rowKey(row)} className="hover:bg-muted/40">
                            {columns.map((column) => (
                                <td
                                    key={column.header}
                                    className="px-4 py-3 align-middle whitespace-nowrap"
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
