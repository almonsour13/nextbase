"use client";

import { useState } from "react";
import { Input } from "@/shared/components/ui/input";

import { useController } from "react-hook-form";

export type PermissionGroup = [
    category: string,
    permissions: { id: string; name: string; key: string }[],
];

/**
 * The `permissionIds` field of a role form, grouped by category.
 * Must be rendered inside a React Hook Form provider.
 */
export function PermissionCheckboxes({
    groups,
    showKeys,
}: {
    groups: PermissionGroup[];
    showKeys?: boolean;
}) {
    // Controlled, so the value stays an array even with a single checkbox.
    const { field } = useController({ name: "permissionIds" });
    const selected: string[] = field.value ?? [];

    function toggle(id: string, checked: boolean) {
        field.onChange(
            checked
                ? [...selected, id].sort()
                : selected.filter((item) => item !== id),
        );
    }

    const [search, setSearch] = useState("");
    const needle = search.trim().toLowerCase();
    const visible = groups
        .map(
            ([category, items]) =>
                [
                    category,
                    items.filter(({ name, key }) =>
                        `${name} ${key}`.toLowerCase().includes(needle),
                    ),
                ] as const,
        )
        .filter(([, items]) => items.length > 0);

    /** Applies to the permissions currently shown in the category. */
    function toggleAll(ids: string[], checked: boolean) {
        const rest = selected.filter((id) => !ids.includes(id));
        field.onChange(checked ? [...rest, ...ids].sort() : rest);
    }

    if (groups.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    // Enter would otherwise save the role.
                    onKeyDown={(event) => {
                        if (event.key === "Enter") event.preventDefault();
                    }}
                    placeholder="Search permissions"
                    aria-label="Search permissions"
                    className="sm:max-w-xs"
                />
                <p role="status" className="text-sm text-muted-foreground">
                    {selected.length} selected
                </p>
            </div>
            {visible.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No matching permissions.
                </p>
            ) : null}
            {visible.map(([category, permissions]) => {
                const ids = permissions.map(({ id }) => id);
                const all = ids.every((id) => selected.includes(id));
                return (
                    <fieldset
                        key={category}
                        className="rounded-lg border bg-background p-4"
                    >
                        <legend className="px-1 text-sm font-semibold">
                            {category}
                        </legend>
                        <label className="mb-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <input
                                type="checkbox"
                                checked={all}
                                onChange={(event) =>
                                    toggleAll(ids, event.target.checked)
                                }
                                className="size-4 accent-primary"
                            />
                            Select all in {category}
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {permissions.map((permission) => (
                                <label
                                    key={permission.id}
                                    className="flex items-start gap-3 text-sm"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(
                                            permission.id,
                                        )}
                                        onChange={(event) =>
                                            toggle(
                                                permission.id,
                                                event.target.checked,
                                            )
                                        }
                                        className="mt-0.5 size-4 shrink-0 accent-primary"
                                    />
                                    <span className="min-w-0">
                                        <span className="block font-medium">
                                            {permission.name}
                                        </span>
                                        {showKeys ? (
                                            <span className="block font-mono text-xs break-all text-muted-foreground">
                                                {permission.key}
                                            </span>
                                        ) : null}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                );
            })}
        </div>
    );
}
