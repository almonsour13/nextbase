"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";

import {
    accountSearch,
    parseAccountFilters,
    type AccountFilters,
} from "@/features/admin/accounts/api/account-queries";
import { getAccountColumns } from "@/features/admin/accounts/components/account-columns";
import { useAccountList } from "@/features/admin/accounts/hooks/use-account-list";
import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";
import { DataTable } from "@/shared/components/data-table";
import { EmptyState } from "@/shared/components/empty-state";
import { NativeSelect } from "@/shared/components/native-select";
import { Input } from "@/shared/components/ui/input";
import { PageLoading } from "@/shared/components/page-loading";
import { QueryError } from "@/shared/components/query-error";
import { Button, buttonVariants } from "@/shared/components/ui/button";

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
    const filters = parseAccountFilters(Object.fromEntries(useSearchParams()));
    const { q, status, page } = filters;
    const { data, error, isPlaceholderData, refetch } = useAccountList(
        role,
        filters,
    );

    // The input follows the URL (back, forward) without undoing typing.
    const [draft, setDraft] = useState({ q, text: q });
    if (draft.q !== q)
        setDraft({ q, text: draft.text.trim() === q ? draft.text : q });

    useEffect(() => {
        const next = draft.text.trim();
        if (next === q) return;
        const timer = setTimeout(
            () => show({ q: next, status, page: 1 }, "replace"),
            300,
        );
        return () => clearTimeout(timer);
    }, [draft.text, q, status]);

    // Past the last page, for example after deleting its only account.
    const lastPage = data && !isPlaceholderData ? data.totalPages : undefined;
    useEffect(() => {
        if (lastPage !== undefined && page > lastPage)
            show({ q, status, page: lastPage }, "replace");
    }, [lastPage, q, status, page]);

    const pageLink = (target: number, label: string) => (
        <a
            href={accountSearch({ q, status, page: target }) || "?"}
            onClick={(event: MouseEvent) => {
                // Leave "open in new tab" clicks to the browser.
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                show({ q, status, page: target });
            }}
            className={buttonVariants({
                variant: "outline",
                className: "h-9 px-3",
            })}
        >
            {label}
        </a>
    );

    return (
        <>
            <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                    event.preventDefault();
                    show({ q: draft.text.trim(), status, page: 1 });
                }}
            >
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
                    className="sm:max-w-sm"
                />
                <NativeSelect
                    name="status"
                    value={status ?? ""}
                    onChange={(event) =>
                        show(
                            parseAccountFilters({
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
                <Button type="submit" variant="outline" size="lg"
                    className="px-4">
                    Apply
                </Button>
            </form>

            {error ? (
                <QueryError error={error} retry={() => void refetch()} />
            ) : null}

            {!data ? (
                error ? null : (
                    <PageLoading />
                )
            ) : (
                <div
                    aria-busy={isPlaceholderData}
                    className={`space-y-6 ${isPlaceholderData ? "opacity-60" : ""}`}
                >
                    <DataTable
                        caption={title}
                        columns={getAccountColumns(timeZone)}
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
