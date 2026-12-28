"use client";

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

    return groups.map(([category, permissions]) => (
        <fieldset key={category} className="rounded-lg border bg-background p-4">
            <legend className="px-1 text-sm font-semibold">{category}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
                {permissions.map((permission) => (
                    <label key={permission.id} className="flex items-start gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={selected.includes(permission.id)}
                            onChange={(event) => toggle(permission.id, event.target.checked)}
                            className="mt-0.5 size-4 shrink-0 accent-primary"
                        />
                        <span className="min-w-0">
                            <span className="block font-medium">{permission.name}</span>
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
    ));
}
