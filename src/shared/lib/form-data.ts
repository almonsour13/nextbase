/** A trimmed text field, or "" when it is missing or is a file. */
export function formString(data: FormData, key: string) {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
}
