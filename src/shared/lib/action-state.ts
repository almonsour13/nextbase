/** Result returned by every form Server Action. Safe to send to the browser. */
export type ActionState = {
    ok?: boolean;
    /** Success message. */
    message?: string;
    /** Failure message that is safe to show to the user. */
    error?: string;
    fieldErrors?: Record<string, string>;
    /** A one-time link for the user to copy (password reset). */
    link?: string;
};

export type FormAction = (formData: FormData) => Promise<ActionState | void>;
