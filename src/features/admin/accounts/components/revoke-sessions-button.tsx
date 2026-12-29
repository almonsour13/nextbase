"use client";

import { ConfirmAction } from "@/shared/components/confirm-action";
import { apiRequest, toFormResult } from "@/shared/lib/api-client";

export function RevokeSessionsButton({ accountId }: { accountId: string }) {
    return (
        <ConfirmAction
            label="Sign out their devices"
            title="Sign out this account?"
            description="Every session ends and they must sign in again."
            action={() =>
                toFormResult(async () => {
                    await apiRequest(
                        "DELETE",
                        `/api/v1/admin/accounts/${encodeURIComponent(accountId)}/sessions`,
                    );
                    return { ok: true, message: "Signed out on all devices." };
                })
            }
        />
    );
}
