"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, Eye, EyeOff, Loader2 } from "lucide-react";
import {
    useEffect,
    useId,
    useLayoutEffect,
    useState,
    type ComponentProps,
    type ReactNode,
} from "react";
import {
    FormProvider,
    useForm,
    useFormContext,
    type DefaultValues,
    type FieldValues,
    type Resolver,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { NativeSelect } from "@/shared/components/native-select";
import { Input } from "@/shared/components/ui/input";
import { UnsavedGuard } from "@/shared/components/unsaved-guard";
import { Button } from "@/shared/components/ui/button";
import type { ActionState } from "@/shared/lib/action-state";
import { cn } from "@/shared/lib/utils";

type FormSchema = z.ZodType<FieldValues, FieldValues>;

export type ActionFormProps<Schema extends FormSchema = FormSchema> = {
    schema: Schema;
    action: (values: z.output<Schema>) => Promise<ActionState | void>;
    /** For controlled fields. Other fields can use their own `defaultValue`. */
    defaultValues?: DefaultValues<z.input<Schema>>;
    /** Fields. Leave out for a button-only form. */
    children?: ReactNode;
    submitLabel: string;
    pendingLabel?: string;
    className?: string;
    submitClassName?: string;
    resetOnSuccess?: boolean;
    /** For edit forms: submit stays disabled until a value changes. */
    requireChanges?: boolean;
    /** Ask before leaving with typed values. Implied by `requireChanges`. */
    warnUnsaved?: boolean;
    onDirtyChange?: (dirty: boolean) => void;
};

/** What a feature's form component accepts from its page. */
export type FormViewProps = Omit<
    ActionFormProps,
    "schema" | "action" | "defaultValues"
>;

/**
 * Next.js keeps a left page alive, hidden. Rebuilding the form on the way out
 * means returning never shows old edits or asks to discard them.
 */
export function ActionForm<Schema extends FormSchema>(
    props: ActionFormProps<Schema>,
) {
    const [version, setVersion] = useState(0);
    useLayoutEffect(() => () => setVersion((value) => value + 1), []);
    return <FormInstance key={version} {...props} />;
}

/**
 * A React Hook Form validated by a Zod schema and wired to an async action
 * (usually a feature hook), with pending, error and success feedback.
 * method="post" keeps passwords out of the URL if submitted before hydration.
 */
function FormInstance<Schema extends FormSchema>({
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
    warnUnsaved,
    onDirtyChange,
}: ActionFormProps<Schema>) {
    const [state, setState] = useState<ActionState>({});
    const form = useForm<FieldValues, unknown, FieldValues>({
        // The schema is generic here, so its field types cannot be inferred.
        resolver: zodResolver(schema) as unknown as Resolver<FieldValues>,
        defaultValues,
    });
    const { isSubmitting: pending, isDirty } = form.formState;

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty, onDirtyChange]);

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
            <UnsavedGuard
                dirty={Boolean(requireChanges || warnUnsaved) && isDirty}
            />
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
                {state.link ? <ResetLink link={state.link} /> : null}
                {children}
                <div
                    className={cn(
                        "col-span-full",
                        // Edit forms can be long: keep Save in reach.
                        requireChanges &&
                            isDirty &&
                            "sticky bottom-2 z-[5] flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-3 shadow-md",
                    )}
                >
                    {requireChanges && isDirty ? (
                        <p role="status" className="text-xs text-warning">
                            You have unsaved changes.
                        </p>
                    ) : null}
                    <Button
                        type="submit"
                        disabled={pending || (requireChanges && !isDirty)}
                        size="lg"
                        className={cn("px-4", submitClassName)}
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

function ResetLink({ link }: { link: string }) {
    const [copied, setCopied] = useState(false);
    const id = useId();

    async function copy() {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            toast.success("Link copied.");
        } catch {
            toast.error("Could not copy. Select the link and copy it.");
        }
    }

    return (
        <div className="space-y-1.5 text-sm font-medium">
            <label htmlFor={id}>One-time reset link (shown only now)</label>
            <div className="flex gap-2">
                <Input
                    id={id}
                    readOnly
                    value={link}
                    onFocus={(event) => event.currentTarget.select()}
                />
                <Button type="button" variant="outline" onClick={copy}>
                    {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>
        </div>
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
    const isPassword = props.type === "password";
    const [revealed, setRevealed] = useState(false);

    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <div className="relative">
                <Input
                    aria-invalid={Boolean(error)}
                    aria-describedby={messageId}
                    {...props}
                    className={cn(isPassword && "pr-11")}
                    {...register(name)}
                    id={id}
                    type={revealed ? "text" : props.type}
                />
                {isPassword ? (
                    <button
                        type="button"
                        onClick={() => setRevealed(!revealed)}
                        aria-label="Show password"
                        aria-pressed={revealed}
                        className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        {revealed ? (
                            <EyeOff className="size-4" aria-hidden />
                        ) : (
                            <Eye className="size-4" aria-hidden />
                        )}
                    </button>
                ) : null}
            </div>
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
            <NativeSelect
                aria-invalid={Boolean(error)}
                {...props}
                {...register(name)}
            >
                {children}
            </NativeSelect>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
    );
}
