"use client";

import { profileSchema } from "@/features/profile/schemas/profile.schema";
import { useProfileActions } from "@/features/profile/hooks/use-profile";
import { ActionForm, Field } from "@/shared/components/action-form";

export function ProfileForm({ name }: { name: string }) {
    const { update } = useProfileActions();
    return (
        <ActionForm
            schema={profileSchema}
            requireChanges
            action={update}
            submitLabel="Save profile"
        >
            <Field
                label="Name"
                name="name"
                defaultValue={name}
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
            />
        </ActionForm>
    );
}
