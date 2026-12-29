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

export function formatDateTime(
    value: Date,
    timeZone = process.env.APP_TIMEZONE || "UTC",
) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
        timeZone,
    }).format(value);
}
