const NOTICES: Record<string, string> = {
    created: "Account created.",
    role: "Account access updated.",
    deleted: "Deleted.",
};

/** Success message after an action that redirected here with ?notice=key. */
export function Notice({ value }: { value?: string | string[] }) {
    const message =
        typeof value === "string" && Object.hasOwn(NOTICES, value)
            ? NOTICES[value]
            : null;
    return message ? (
        <p
            role="status"
            className="rounded-md border bg-muted px-3 py-2 text-sm"
        >
            {message}
        </p>
    ) : null;
}
