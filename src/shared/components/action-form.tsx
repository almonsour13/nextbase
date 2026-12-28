"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import {
    FormProvider,
    useController,
    useForm,
    useFormContext,
    type DefaultValues,
    type FieldValues,
    type Resolver,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { inputClass } from "@/shared/components/input-class";
import { Button } from "@/shared/components/ui/button";
import type { ActionState } from "@/shared/lib/action-state";
import { cn } from "@/shared/lib/utils";

type FormSchema = z.ZodType<FieldValues, FieldValues>;

export type ActionFormProps<Schema extends FormSchema = FormSchema> = {
    schema: Schema;
    action: (values: z.output<Schema>) => Promise<ActionState | void>;
    /** For controlled fields. Other fields can use their own `defaultValue`. */
    defaultValues?: DefaultValues<z.input<Schema>>;
    children: ReactNode;
    submitLabel: string;
    pendingLabel?: string;
    className?: string;
    submitClassName?: string;
    resetOnSuccess?: boolean;
    /** For edit forms: submit stays disabled until a value changes. */
    requireChanges?: boolean;
};

/** What a feature's form component accepts from its page. */
export type FormViewProps = Omit<
    ActionFormProps,
    "schema" | "action" | "defaultValues"
>;

/**
 * A React Hook Form validated by a Zod schema and wired to an async action
 * (usually a feature hook), with pending, error and success feedback.
 * method="post" keeps passwords out of the URL if submitted before hydration.
 */
export function ActionForm<Schema extends FormSchema>({
    schema,
    action,
    defaultValues,
    children,
    submitLabel,
    pendingLabel = "Saving...",
    className,
    submitClassName,
    resetOnSuccess,
    requireChanges,
}: ActionFormProps<Schema>) {
    const [state, setState] = useState<ActionState>({});
    const form = useForm<FieldValues, unknown, FieldValues>({
        // The schema is generic here, so its field types cannot be inferred.
        resolver: zodResolver(schema) as unknown as Resolver<FieldValues>,
        defaultValues,
    });
    const { isSubmitting: pending, isDirty } = form.formState;

    const onSubmit = form.handleSubmit(async (values) => {
        setState({});
        // A redirecting action returns nothing: Next.js handles the navigation.
        const result = await action(values as z.output<Schema>);
        if (!result) return;
        setState(result);
        for (const [name, message] of Object.entries(result.fieldErrors ?? {}))
            form.setError(name, { message });
        if (!result.ok) return;
        if (result.message) toast.success(result.message);
        if (resetOnSuccess) form.reset();
        // What was saved is now the unchanged state.
        else if (requireChanges) form.reset(form.getValues());
    });

    return (
        <FormProvider {...form}>
            <form
                method="post"
                noValidate
                onSubmit={onSubmit}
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
                    <label className="block space-y-1.5 text-sm font-medium">
                        One-time reset link (shown only now)
                        <input
                            readOnly
                            value={state.link}
                            onFocus={(event) => event.currentTarget.select()}
                            className={inputClass}
                        />
                    </label>
                ) : null}
                {children}
                <div className="col-span-full">
                    <Button
                        type="submit"
                        disabled={pending || (requireChanges && !isDirty)}
                        className={cn("h-10 px-4", submitClassName)}
                    >
                        {pending ? (
                            <Loader2
                                className="size-4 animate-spin"
                                aria-hidden
                            />
                        ) : null}
                        {pending ? pendingLabel : submitLabel}
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
}

function useFieldError(name: string) {
    const { formState } = useFormContext();
    return formState.errors[name]?.message as string | undefined;
}

type FieldProps = ComponentProps<"input"> & {
    label: string;
    name: string;
    hint?: string;
};

export function Field({ label, name, hint, className, ...props }: FieldProps) {
    const { register } = useFormContext();
    const error = useFieldError(name);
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
                aria-invalid={Boolean(error)}
                aria-describedby={messageId}
                className={inputClass}
                {...props}
                {...register(name)}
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

export function HiddenField({ name, value }: { name: string; value: string }) {
    const { register } = useFormContext();
    return <input type="hidden" defaultValue={value} {...register(name)} />;
}

export function SelectField({
    name,
    children,
    ...props
}: ComponentProps<"select"> & { name: string }) {
    const { register } = useFormContext();
    const error = useFieldError(name);

    return (
        <div className="space-y-1.5">
            <select
                aria-invalid={Boolean(error)}
                className={inputClass}
                {...props}
                {...register(name)}
            >
                {children}
            </select>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
    );
}

/** One box of a list. Controlled, so the value is an array even with one box. */
export function CheckboxOption({
    name,
    value,
    ...props
}: ComponentProps<"input"> & { name: string; value: string }) {
    const { field } = useController({ name });
    const selected: string[] = field.value ?? [];

    return (
        <input
            {...props}
            type="checkbox"
            name={name}
            checked={selected.includes(value)}
            onChange={(event) =>
                field.onChange(
                    event.target.checked
                        ? [...selected, value].sort()
                        : selected.filter((item) => item !== value),
                )
            }
        />
    );
}
