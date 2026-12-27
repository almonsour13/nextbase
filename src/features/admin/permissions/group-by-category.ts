/** Groups permissions by category, sorted by category and then by name. */
export function groupByCategory<T extends { category: string; name: string }>(
    items: T[],
): [string, T[]][] {
    const groups = new Map<string, T[]>();
    const sorted = [...items].sort(
        (a, b) =>
            a.category.localeCompare(b.category) ||
            a.name.localeCompare(b.name),
    );
    for (const item of sorted)
        groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
    return [...groups];
}
