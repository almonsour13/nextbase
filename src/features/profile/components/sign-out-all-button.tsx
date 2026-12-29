"use client";

import { ConfirmAction } from "@/shared/components/confirm-action";
import { apiRequest, toFormResult } from "@/shared/lib/api-client";
import { getQueryClient } from "@/shared/lib/query-client";

export function SignOutAllButton() {
    return (
        <ConfirmAction
            label="Sign out all devices"
            title="Sign out everywhere?"
            description="This includes the device you are using now."
            action={() =>
                toFormResult(async () => {
                    await apiRequest("POST", "/api/v1/profile/sign-out-all");
                    getQueryClient().clear();
                    window.location.assign("/login");
                })
            }
        />
    );
}
