"use client";

import { useCan } from "@/shared/components/access";
import { managePermission } from "@/shared/lib/permissions";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import {
    accountSearch,
    parseAccountFilters,
    type AccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import { getAccountColumns } from "@/features/admin/accounts/components/account-columns";
import { BulkActions } from "@/features/admin/accounts/components/bulk-actions";
import { useAccountList } from "@/features/admin/accounts/hooks/use-account-list";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { DataTable } from "@/shared/components/data-table";
import { EmptyState } from "@/shared/components/empty-state";
import { NativeSelect } from "@/shared/components/native-select";
import { Input } from "@/shared/components/ui/input";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";
import { Button, buttonVariants } from "@/shared/components/ui/button";

const sortKeys: Record<string, AccountFilters["sort"]> = {
    Name: "name",
    Registered: "createdAt",
    "Last sign-in": "lastLoginAt",
};

type AccountListProps = {
    role: AccountRole;
    title: string;
    timeZone: string;
};

/** The URL holds the filters; native history updates it without a navigation. */
function show(filters: AccountFilters, mode: "push" | "replace" = "push") {
    const url = `${window.location.pathname}${accountSearch(filters)}`;
    window.history[`${mode}State`](null, "", url);
}

export function AccountList({ role, title, timeZone }: AccountListProps) {
    const can = useCan();
    const canManage = can(managePermission(role));
    const canSelect = canManage || can("roles.view", "roles.assign");
    const filters = parseAccountFilters(Object.fromEntries(useSearchParams()));
    const { q, status, page, sort, dir, size } = filters;
    // Everything but the page: changing any of these starts at page 1.
    const view = { status, sort, dir, size };
    const [selected, setSelected] = useState<string[]>([]);
    const { data, error, isPlaceholderData, refetch } = useAccountList(
        role,
        filters,
    );

    // The input follows the URL (back, forward) without undoing typing.
    const [draft, setDraft] = useState({ q, text: q });
    if (draft.q !== q)
        setDraft({ q, text: draft.text.trim() === q ? draft.text : q });

    // Opening a result cancels a search that has not been applied yet,
    // which would otherwise replace the account page with the list again.
    const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => {
        const next = draft.text.trim();
        if (next === q) return;
        const current = { status, sort, dir, size };
        const timer = setTimeout(
            () => show({ q: next, ...current, page: 1 }, "replace"),
            300,
        );
        pending.current = timer;
        return () => clearTimeout(timer);
    }, [draft.text, q, status, sort, dir, size]);

    // Past the last page, for example after deleting its only account.
    // Only rows on screen can be acted on.
    const selectedIds = selected.filter((id) =>
        data?.accounts.some((account) => account.id === id),
    );
    const lastPage = data && !isPlaceholderData ? data.totalPages : undefined;
    useEffect(() => {
        if (lastPage !== undefined && page > lastPage)
            show({ q, status, sort, dir, size, page: lastPage }, "replace");
    }, [lastPage, q, status, sort, dir, size, page]);

    const pageLink = (target: number, label: string) => (
        <a
            href={accountSearch({ q, ...view, page: target }) || "?"}
            onClick={(event: MouseEvent) => {
                // Leave "open in new tab" clicks to the browser.
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                show({ q, ...view, page: target });
            }}
            className={buttonVariants({
                variant: "outline",
                className: "h-9 px-3",
            })}
        >
            {label}
        </a>
    );

    const columns = getAccountColumns(timeZone, role === "ADMIN").map(
        (column) => {
            const key = sortKeys[column.header];
            if (!key) return column;
            const active = (sort ?? "createdAt") === key;
            const current = dir ?? "desc";
            const next = active && current === "asc" ? "desc" : "asc";
            return {
                ...column,
                sorted: active
                    ? current === "asc"
                        ? ("ascending" as const)
                        : ("descending" as const)
                    : undefined,
                headerContent: (
                    <button
                        type="button"
                        onClick={() =>
                            show({ q, ...view, sort: key, dir: next, page: 1 })
                        }
                        className="flex h-8 cursor-pointer items-center gap-1 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        {column.header}
                        {active ? (
                            <span aria-hidden>
                                {current === "asc" ? "↑" : "↓"}
                            </span>
                        ) : null}
                    </button>
                ),
            };
        },
    );

    /** A click anywhere in a row opens it; the name link serves keyboards. */
    function openRow(event: MouseEvent) {
        const target = event.target as Element;
        if (target.closest("a, tbody tr")) clearTimeout(pending.current);
        if (target.closest("a, button, input, input, select, th")) return;
        target.closest("tr")?.querySelector("a")?.click();
    }

    return (
        <>
            <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                    event.preventDefault();
                    show({ q: draft.text.trim(), ...view, page: 1 });
                }}
            >
                <div className="relative sm:w-full sm:max-w-sm">
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                    />
                    <Input
                        name="q"
                        type="search"
                        value={draft.text}
                        maxLength={100}
                        onChange={(event) =>
                            setDraft({ q, text: event.target.value })
                        }
                        placeholder="Search name or email"
                        aria-label="Search name or email"
                        className="pl-9"
                    />
                </div>
                <NativeSelect
                    name="status"
                    value={status ?? ""}
                    onChange={(event) =>
                        show(
                            parseAccountFilters({
                                ...view,
                                q: draft.text,
                                status: event.target.value,
                            }),
                        )
                    }
                    aria-label="Status"
                    className="sm:w-44"
                >
                    <option value="">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                </NativeSelect>
                {q || status || draft.text ? (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                            setDraft({ q: "", text: "" });
                            show({ q: "", sort, dir, size, page: 1 });
                        }}
                    >
                        Clear filters
                    </Button>
                ) : null}
            </form>

            {error ? (
                <QueryError error={error} retry={() => void refetch()} />
            ) : null}

            {!data ? (
                error ? null : (
                    <PageLoading variant="table" />
                )
            ) : (
                <div
                    aria-busy={isPlaceholderData}
                    onClick={openRow}
                    className={`space-y-6 [&_tbody_tr]:cursor-pointer ${isPlaceholderData ? "opacity-60" : ""}`}
                >
                    {selectedIds.length > 0 ? (
                        <BulkActions
                            ids={selectedIds}
                            role={role}
                            onDone={() => setSelected([])}
                        />
                    ) : null}
                    <DataTable
                        caption={title}
                        columns={[
                            ...(canSelect
                                ? [
                                      {
                                          header: "Select",
                                          headerContent: (
                                              <input
                                                  type="checkbox"
                                                  className="size-4 align-middle accent-primary"
                                                  aria-label="Select all on this page"
                                                  checked={
                                                      data.accounts.length >
                                                          0 &&
                                                      data.accounts.every(
                                                          (account) =>
                                                              selectedIds.includes(
                                                                  account.id,
                                                              ),
                                                      )
                                                  }
                                                  onChange={(event) =>
                                                      setSelected(
                                                          event.target.checked
                                                              ? data.accounts.map(
                                                                    (account) =>
                                                                        account.id,
                                                                )
                                                              : [],
                                                      )
                                                  }
                                              />
                                          ),
                                          className: "w-10",
                                          cell: (
                                              account: (typeof data.accounts)[number],
                                          ) => (
                                              <input
                                                  type="checkbox"
                                                  className="size-4 accent-primary"
                                                  aria-label={`Select ${account.name || account.email}`}
                                                  checked={selected.includes(
                                                      account.id,
                                                  )}
                                                  onChange={(event) =>
                                                      setSelected(
                                                          event.target.checked
                                                              ? [
                                                                    ...selectedIds,
                                                                    account.id,
                                                                ]
                                                              : selectedIds.filter(
                                                                    (id) =>
                                                                        id !==
                                                                        account.id,
                                                                ),
                                                      )
                                                  }
                                              />
                                          ),
                                      },
                                  ]
                                : []),
                            ...columns,
                        ]}
                        rows={data.accounts}
                        rowKey={(account) => account.id}
                        empty={
                            <EmptyState
                                title="No accounts found"
                                description={
                                    q || status
                                        ? "Try a different search or status."
                                        : "Accounts will appear here once added."
                                }
                            />
                        }
                    />
                    <nav
                        aria-label="Pagination"
                        className="flex items-center justify-between gap-3 text-sm"
                    >
                        <p className="text-muted-foreground">
                            {data.total}{" "}
                            {data.total === 1 ? "account" : "accounts"}, page{" "}
                            {data.page} of {data.totalPages}
                        </p>
                        <div className="flex gap-2">
                            <NativeSelect
                                aria-label="Rows per page"
                                value={size ?? 20}
                                onChange={(event) =>
                                    show(
                                        parseAccountFilters({
                                            ...view,
                                            q,
                                            size: event.target.value,
                                        }),
                                    )
                                }
                                className="w-20"
                            >
                                {[10, 20, 50].map((value) => (
                                    <option key={value}>{value}</option>
                                ))}
                            </NativeSelect>
                            {page > 1
                                ? pageLink(
                                      Math.min(page - 1, data.totalPages),
                                      "Previous",
                                  )
                                : null}
                            {page < data.totalPages
                                ? pageLink(page + 1, "Next")
                                : null}
                        </div>
                    </nav>
                </div>
            )}
        </>
    );
}
