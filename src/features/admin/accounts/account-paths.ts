import type { AccountRole } from "@/features/admin/accounts/schemas/account.schema";

export const accountListPath = (role: AccountRole) =>
    role === "ADMIN" ? "/admin/admins" : "/admin/users";

export const accountPath = (account: {
    id: string;
    accountRole: AccountRole;
}) => `${accountListPath(account.accountRole)}/${account.id}`;
