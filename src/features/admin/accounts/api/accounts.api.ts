import type {
    AccountRole,
    AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import { apiRequest } from "@/shared/lib/api-client";

const base = "/api/v1/admin/accounts";
const account = (id: string) => `${base}/${encodeURIComponent(id)}`;

export const accountsApi = {
    create: (input: Record<string, unknown>) =>
        apiRequest<{ id: string; accountRole: AccountRole }>(
            "POST",
            base,
            input,
        ),
    update: (id: string, input: Record<string, unknown>) =>
        apiRequest("PATCH", account(id), input),
    setStatus: (id: string, status: AccountStatus) =>
        apiRequest("PATCH", account(id), { status }),
    setRole: (id: string, accountRole: AccountRole) =>
        apiRequest("PATCH", account(id), { accountRole }),
    remove: (id: string) => apiRequest("DELETE", account(id)),
    createResetLink: (id: string) =>
        apiRequest<{ link: string }>("POST", `${account(id)}/reset-link`),
};
