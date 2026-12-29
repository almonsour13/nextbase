"use client";

import { DiscardDialog } from "@/shared/components/unsaved-guard";

import {
    PermissionCheckboxes,
    type PermissionGroup,
} from "@/features/admin/roles/components/permission-checkboxes";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useRole } from "@/features/admin/roles/hooks/use-role";
import { useRoleMutations } from "@/features/admin/roles/hooks/use-role-mutation";
import {
    roleInputSchema,
    roleUpdateSchema,
    type RoleFormInput,
    type RoleFormValues,
} from "@/features/admin/roles/schemas/role.schema";
import type { RoleDetail } from "@/features/admin/roles/types/role.types";
import { QueryError } from "@/shared/components/query-error";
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

type RoleFormDialogProps = {
    /** Leave out to create a role. */
    roleId?: string;
    permissionGroups?: PermissionGroup[];
    /** Opens the dialog on arrival, for "New role" links. */
    defaultOpen?: boolean;
};

const formValues = (role?: RoleDetail): RoleFormInput => ({
    name: role?.name ?? "",
    key: role?.key ?? "",
    description: role?.description ?? "",
    permissionIds:
        role?.permissions.map(({ permissionId }) => permissionId).sort() ?? [],
});

export function RoleFormDialog({
    roleId,
    permissionGroups = [],
    defaultOpen = false,
}: RoleFormDialogProps) {
    const { create, update, isSaving } = useRoleMutations();
    const [open, setOpen] = useState(defaultOpen);
    const isEdit = roleId !== undefined;
    // Loaded when the dialog opens: the list only has permission counts.
    const { data: role, error, refetch } = useRole(roleId, open);
    // Saving before the role loads would remove all of its permissions.
    const ready = !isEdit || role !== undefined;

    const form = useForm<RoleFormInput, unknown, RoleFormValues>({
        // An existing key is read-only, so editing does not validate it.
        resolver: zodResolver(
            isEdit
                ? roleUpdateSchema.extend({ key: z.string() })
                : roleInputSchema,
        ),
        defaultValues: formValues(),
    });
    const {
        register,
        handleSubmit,
        reset,
        setError,
        setFocus,
        formState: { errors, isSubmitting, isDirty },
    } = form;
    const id = (field: string) => `role-${role?.id ?? "new"}-${field}`;

    // defaultValues are read once, so apply the role when it arrives.
    useEffect(() => {
        if (open && role) reset(formValues(role), { keepDirtyValues: true });
    }, [open, role, reset]);

    // The fields are disabled while loading, so focus Name once they are not.
    useEffect(() => {
        if (!open || !ready) return;
        const frame = requestAnimationFrame(() => setFocus("name"));
        return () => cancelAnimationFrame(frame);
    }, [open, ready, setFocus]);

    const [discarding, setDiscarding] = useState(false);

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
            reset(formValues());
            setOpen(false);
        },
        [reset],
    );

    function close() {
        setDiscarding(false);
        reset(formValues());
        setOpen(false);
        // So a reload does not open it again.
        if (defaultOpen)
            window.history.replaceState(null, "", window.location.pathname);
    }

    const onSubmit = handleSubmit(async (values) => {
        // Saving before the role loads would remove all of its permissions.
        if (!ready) return;
        const result = roleId
            ? await update(roleId, {
                  name: values.name,
                  description: values.description ?? "",
                  permissionIds: values.permissionIds ?? [],
              })
            : await create(values);
        if (!result) return;
        if (result.ok) {
            toast.success(result.message);
            close();
            return;
        }
        for (const [name, message] of Object.entries(result.fieldErrors ?? {}))
            setError(name as keyof RoleFormInput, { message });
        toast.error(result.error);
    });

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (isSaving) return;
                if (next) setOpen(true);
                else if (isDirty) setDiscarding(true);
                else close();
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
                {isEdit ? "Edit" : "New role"}
            </DialogTrigger>
            <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "Edit role" : "New role"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? "Change the details and permissions of this role."
                            : "Name the role and choose its permissions."}
                    </DialogDescription>
                </DialogHeader>
                {error ? (
                    <QueryError error={error} retry={() => void refetch()} />
                ) : null}
                <FormProvider {...form}>
                    <form
                        noValidate
                        onSubmit={onSubmit}
                        className="flex min-h-0 flex-col gap-4"
                    >
                        {/* The overlay covers the fields only, so Cancel stays usable. */}
                        <div className="relative min-h-0 overflow-y-auto p-1">
                            <fieldset disabled={!ready} className="min-w-0">
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor={id("name")}>
                                            Name
                                        </FieldLabel>
                                        <Input
                                            {...register("name")}
                                            id={id("name")}
                                            maxLength={80}
                                            aria-invalid={!!errors.name}
                                        />
                                        <FieldError>
                                            {errors.name?.message}
                                        </FieldError>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor={id("key")}>
                                            Key
                                        </FieldLabel>
                                        <Input
                                            {...register("key")}
                                            id={id("key")}
                                            readOnly={isEdit}
                                            maxLength={120}
                                            placeholder="project.editor"
                                            aria-invalid={!!errors.key}
                                        />
                                        <FieldError>
                                            {errors.key?.message}
                                        </FieldError>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor={id("description")}>
                                            Description
                                        </FieldLabel>
                                        <Textarea
                                            {...register("description")}
                                            id={id("description")}
                                            maxLength={240}
                                            aria-invalid={!!errors.description}
                                        />
                                        <FieldError>
                                            {errors.description?.message}
                                        </FieldError>
                                    </Field>
                                    {permissionGroups.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            There are no permissions yet.
                                        </p>
                                    ) : null}
                                    <PermissionCheckboxes
                                        groups={permissionGroups}
                                    />
                                    <FieldError>
                                        {errors.permissionIds?.message}
                                    </FieldError>
                                </FieldGroup>
                            </fieldset>
                            {!ready && !error ? (
                                <div
                                    role="status"
                                    aria-label="Loading role"
                                    className="absolute inset-0 flex items-center justify-center bg-background/80"
                                >
                                    <Loader2 className="size-8 animate-spin" />
                                </div>
                            ) : null}
                        </div>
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
                                disabled={
                                    isSubmitting ||
                                    !ready ||
                                    (isEdit && !isDirty)
                                }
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
                                      : "Create role"}
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
            <DiscardDialog
                open={discarding}
                onKeep={() => setDiscarding(false)}
                onDiscard={close}
            />
        </Dialog>
    );
}
