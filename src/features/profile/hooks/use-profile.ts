"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { profileApi } from "@/features/profile/api/profile.api";
import { toFormResult } from "@/shared/lib/api-client";

export function useProfileActions() {
    const router = useRouter();
    const updateProfile = useMutation({
        mutationFn: (name: string) => profileApi.update({ name }),
        onSuccess: () => router.refresh(),
    });

    return {
        update: ({ name }: { name: string }) =>
            toFormResult(async () => {
                await updateProfile.mutateAsync(name);
                return { ok: true, message: "Profile saved." };
            }),
    };
}
