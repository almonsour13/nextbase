"use client";

import { DiscardDialog } from "@/shared/components/unsaved-guard";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { usePermissionMutations } from "@/features/admin/permissions/hooks/use-permission-mutations";
import {
    permissionDetailsSchema,
    permissionInputSchema,
} from "@/features/admin/permissions/schemas/permission.schema";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/shared/components/ui/dialog";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";

type PermissionFormDialogProps = {
    permission?: {
        id: string;
        name: string;
        key: string;
        category: string;
        description: string | null;
    };
};

type FormInput = z.input<typeof permissionInputSchema>;
type FormValues = z.output<typeof permissionInputSchema>;

const formValues = (
    permission?: PermissionFormDialogProps["permission"],
): FormInput => ({
    name: permission?.name ?? "",
    key: permission?.key ?? "",
    category: permission?.category ?? "",
    description: permission?.description ?? "",
});

export function PermissionFormDialog({
    permission,
}: PermissionFormDialogProps) {
    const { create, update, isSaving } = usePermissionMutations();
    const [open, setOpen] = useState(false);
    const [discarding, setDiscarding] = useState(false);
    const isEdit = permission !== undefined;
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting, isDirty },
    } = useForm<FormInput, unknown, FormValues>({
        // An existing key is read-only, so editing does not validate it.
        resolver: zodResolver(
            isEdit
                ? permissionDetailsSchema.extend({ key: z.string() })
                : permissionInputSchema,
        ),
        defaultValues: formValues(permission),
    });
    const id = (field: string) =>
        `permission-${permission?.id ?? "new"}-${field}`;

    // Leaving the page with edits (such as with Back) discards them. Only when
    // edited, so a dialog opened by its link is left alone.
    const edited = useRef(false);
    useLayoutEffect(() => {
        edited.current = isDirty;
    });
    useLayoutEffect(
        () => () => {
            if (!edited.current) return;
            setDiscarding(false);
            setOpen(false);
        },
        [],
    );

    const onSubmit = handleSubmit(async (values) => {
        const result = permission
            ? await update(permission.id, values)
            : await create(values);
        if (!result) return;
        if (result.ok) {
            toast.success(result.message);
            setOpen(false);
            return;
        }
        for (const [name, message] of Object.entries(result.fieldErrors ?? {}))
            setError(name as keyof FormInput, { message });
        toast.error(result.error);
    });

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (isSaving) return;
                // Start every opening from the latest saved values.
                if (next) reset(formValues(permission));
                else if (isDirty) return setDiscarding(true);
                setOpen(next);
            }}
        >
            <DialogTrigger
                render={
                    <Button
                        variant={isEdit ? "outline" : "default"}
                        className={isEdit ? "h-10 md:h-8" : undefined}
                    />
                }
            >
                {isEdit ? "Edit" : "New permission"}
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "Edit permission" : "New permission"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? "The key cannot change, because application code checks it."
                            : "Add a permission that roles can be granted."}
                    </DialogDescription>
                </DialogHeader>
                <form noValidate onSubmit={onSubmit} className="grid gap-4">
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor={id("name")}>Name</FieldLabel>
                            <Input
                                id={id("name")}
                                {...register("name")}
                                required
                                minLength={2}
                                maxLength={80}
                                aria-invalid={!!errors.name}
                            />
                            <FieldError>{errors.name?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor={id("key")}>Key</FieldLabel>
                            <Input
                                id={id("key")}
                                {...register("key")}
                                readOnly={isEdit}
                                required
                                maxLength={120}
                                placeholder="reports.export"
                                aria-invalid={!!errors.key}
                            />
                            <FieldError>{errors.key?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor={id("category")}>
                                Category
                            </FieldLabel>
                            <Input
                                id={id("category")}
                                {...register("category")}
                                required
                                minLength={2}
                                maxLength={60}
                                list="permission-categories"
                                aria-invalid={!!errors.category}
                            />
                            <FieldError>{errors.category?.message}</FieldError>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor={id("description")}>
                                Description
                            </FieldLabel>
                            <Textarea
                                id={id("description")}
                                {...register("description")}
                                maxLength={240}
                                aria-invalid={!!errors.description}
                            />
                            <FieldError>
                                {errors.description?.message}
                            </FieldError>
                        </Field>
                    </FieldGroup>
                    <DialogFooter>
                        <DialogClose
                            render={
                                <Button
                                    variant="outline"
                                    disabled={isSubmitting}
                                />
                            }
                        >
                            Cancel
                        </DialogClose>
                        <Button
                            type="submit"
                            disabled={isSubmitting || (isEdit && !isDirty)}
                        >
                            {isSubmitting ? (
                                <Loader2
                                    className="size-4 animate-spin"
                                    aria-hidden
                                />
                            ) : null}
                            {isSubmitting
                                ? "Saving..."
                                : isEdit
                                  ? "Save changes"
                                  : "Create permission"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
            <DiscardDialog
                open={discarding}
                onKeep={() => setDiscarding(false)}
                onDiscard={() => {
                    setDiscarding(false);
                    setOpen(false);
                }}
            />
        </Dialog>
    );
}
