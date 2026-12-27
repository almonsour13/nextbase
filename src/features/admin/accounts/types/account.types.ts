import type { Prisma } from "@/generated/prisma/client";
import type { accountSelect } from "@/features/admin/accounts/server/account.repository";

export type Account = Prisma.UserGetPayload<{ select: typeof accountSelect }>;
