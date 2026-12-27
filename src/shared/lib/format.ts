export function formatDate(
    value: Date | string | null,
    timeZone = process.env.APP_TIMEZONE || "UTC",
) {
    if (!value) return "Never";
    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeZone,
    }).format(new Date(value));
}
