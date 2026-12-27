import type { Prisma } from "@/generated/prisma/client";
import type { accountSelect } from "@/features/admin/accounts/server/account.repository";

export type Account = Prisma.UserGetPayload<{ select: typeof accountSelect }>;

/** A table row, from Prisma on the server or JSON from the API. */
export type AccountListItem = Omit<Account, "createdAt" | "lastLoginAt"> & {
    createdAt: Date | string;
    lastLoginAt: Date | string | null;
};

export type AccountListData = {
    accounts: AccountListItem[];
    total: number;
    page: number;
    totalPages: number;
};
