"use client";

import { useCan } from "@/shared/components/access";
import { managePermission } from "@/shared/lib/permissions";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import type { BulkAccountInput } from "@/features/admin/accounts/schemas/bulk.schema";
import { ConfirmAction } from "@/shared/components/confirm-action";
import { NativeSelect } from "@/shared/components/native-select";
import { apiRequest, toFormResult } from "@/shared/lib/api-client";

type Result = { updated: number; failed: number; reason?: string };

export function BulkActions({
    ids,
    role,
    onDone,
}: {
    ids: string[];
    role: "ADMIN" | "USER";
    onDone: () => void;
}) {
    const queryClient = useQueryClient();
    const can = useCan();
    const canManage = can(managePermission(role));
    const canAssign = can("roles.view", "roles.assign");
    const [roleId, setRoleId] = useState("");
    const roles = useQuery({
        queryKey: ["roles", "options"],
        enabled: canAssign,
        queryFn: async (): Promise<{ id: string; name: string; assignable?: boolean }[]> => {
            const response = await fetch("/api/v1/admin/roles");
            const body = await response.json();
            if (!body.success) throw new Error(body.error.message);
            return body.data;
        },
    });

    const run = (input: BulkAccountInput) => () =>
        toFormResult(async () => {
            const { updated, failed, reason } = await apiRequest<Result>(
                "POST",
                "/api/v1/admin/accounts/bulk",
                input,
            );
            await queryClient.invalidateQueries({ queryKey: ["accounts"] });
            if (failed)
                return {
                    ok: false,
                    error: `${updated} updated, ${failed} skipped. ${reason}`,
                };
            onDone();
            return { ok: true, message: `${updated} updated.` };
        });

    const count = `${ids.length} ${ids.length === 1 ? "account" : "accounts"}`;

    return (
        <div
            role="group"
            aria-label="Bulk actions"
            className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4"
        >
            <p className="mr-auto text-sm font-medium">{count} selected</p>
            {canManage ? (
                <>
            <ConfirmAction
                label="Activate"
                title={`Activate ${count}?`}
                description="They will be able to sign in."
                action={run({ action: "activate", ids })}
            />
            <ConfirmAction
                label="Deactivate"
                destructive
                title={`Deactivate ${count}?`}
                description="They will be signed out until reactivated."
                action={run({ action: "deactivate", ids })}
            />
                </>
            ) : null}
            {canAssign ? (
                <>
            <NativeSelect
                aria-label="Role to assign"
                value={roleId}
                onChange={(event) => setRoleId(event.target.value)}
                className="w-44"
            >
                <option value="">Choose a role</option>
                {roles.data
                    ?.filter(
                        (role) =>
                            role.assignable !== false &&
                            !("key" in role && role.key === "super_admin"),
                    )
                    .map((role) => (
                        <option key={role.id} value={role.id}>
                            {role.name}
                        </option>
                    ))}
            </NativeSelect>
            {roleId ? (
                <ConfirmAction
                    label="Assign role"
                    title={`Assign ${roles.data?.find((role) => role.id === roleId)?.name ?? "the role"} to ${count}?`}
                    description="They gain the permissions this role grants."
                    action={run({ action: "assignRole", ids, roleId })}
                />
            ) : null}
                </>
            ) : null}
        </div>
    );
}
