"use client";

import { useRouter } from "next/navigation";

import { profileApi } from "@/features/profile/api/profile.api";
import { toFormResult } from "@/shared/lib/api-client";
import { formString } from "@/shared/lib/form-data";

export function useProfileActions() {
    const router = useRouter();

    return {
        update: (data: FormData) =>
            toFormResult(async () => {
                await profileApi.update({ name: formString(data, "name") });
                router.refresh();
                return { ok: true, message: "Profile saved." };
            }),
    };
}
