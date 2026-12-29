import { Alert } from "@/shared/components/ui/alert";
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
    return message ? <Alert variant="success">{message}</Alert> : null;
}
