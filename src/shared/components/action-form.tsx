"use client";

import {
    createContext,
    useContext,
    useId,
    useState,
    useTransition,
    type ComponentProps,
    type FormEvent,
    type ReactNode,
} from "react";
import { toast } from "sonner";

import { inputClass } from "@/shared/components/input-class";
import { Button } from "@/shared/components/ui/button";
import type { ActionState, FormAction } from "@/shared/lib/action-state";
import { cn } from "@/shared/lib/utils";

const FieldErrors = createContext<Record<string, string>>({});

export type ActionFormProps = {
    action: FormAction;
    children: ReactNode;
    submitLabel: string;
    pendingLabel?: string;
    className?: string;
    submitClassName?: string;
    resetOnSuccess?: boolean;
};

/**
 * A form wired to an async action (usually a feature hook), with pending, error and success feedback.
 * It submits from JavaScript so React does not clear the fields after an error.
 * method="post" keeps passwords out of the URL if submitted before hydration.
 */
export function ActionForm({
    action,
    children,
    submitLabel,
    pendingLabel = "Saving...",
    className,
    submitClassName,
    resetOnSuccess,
}: ActionFormProps) {
    const [state, setState] = useState<ActionState>({});
    const [pending, startTransition] = useTransition();

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);

        startTransition(async () => {
            // A redirecting action returns nothing: Next.js handles the navigation.
            const result = await action(data);
            if (!result) return;
            setState(result);
            if (!result.ok) return;
            if (result.message) toast.success(result.message);
            if (resetOnSuccess) form.reset();
        });
    }

    return (
        <form
            method="post"
            onSubmit={handleSubmit}
            className={cn("space-y-4", className)}
        >
            {state.error ? (
                <p
                    role="alert"
                    className="col-span-full rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                    {state.error}
                </p>
            ) : null}
            {state.ok && state.message ? (
                <p
                    role="status"
                    className="col-span-full rounded-md border bg-muted px-3 py-2 text-sm"
                >
                    {state.message}
                </p>
            ) : null}
            {state.link ? (
                <Field
                    label="One-time reset link (shown only now)"
                    name="link"
                    readOnly
                    value={state.link}
                    onFocus={(event) => event.currentTarget.select()}
                />
            ) : null}
            <FieldErrors value={state.fieldErrors ?? {}}>
                {children}
            </FieldErrors>
            <div className="col-span-full">
                <Button
                    type="submit"
                    disabled={pending}
                    className={cn("h-10 px-4", submitClassName)}
                >
                    {pending ? pendingLabel : submitLabel}
                </Button>
            </div>
        </form>
    );
}

type FieldProps = ComponentProps<"input"> & {
    label: string;
    name: string;
    hint?: string;
};

export function Field({ label, name, hint, className, ...props }: FieldProps) {
    const error = useContext(FieldErrors)[name];
    // Unique per instance: Next.js can keep a previous page hidden in the DOM.
    const generatedId = useId();
    const id = props.id ?? generatedId;
    const messageId = error || hint ? `${id}-message` : undefined;

    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <input
                name={name}
                aria-invalid={Boolean(error)}
                aria-describedby={messageId}
                className={inputClass}
                {...props}
                id={id}
            />
            {messageId ? (
                <p
                    id={messageId}
                    className={cn(
                        "text-xs",
                        error ? "text-destructive" : "text-muted-foreground",
                    )}
                >
                    {error ?? hint}
                </p>
            ) : null}
        </div>
    );
}
