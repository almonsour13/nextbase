import { z } from "zod";

import {
    emailSchema,
    nameSchema,
    newPasswordSchema,
} from "@/features/auth/schemas";

export const accountRoleSchema = z.enum(["ADMIN", "USER"]);
export const accountStatusSchema = z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]);
export const accountIdSchema = z.string().min(1).max(64);

export type AccountRole = z.infer<typeof accountRoleSchema>;
export type AccountStatus = z.infer<typeof accountStatusSchema>;

export const createAccountSchema = z.object({
    name: nameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    accountRole: accountRoleSchema,
});

export const updateAccountSchema = z.object({
    name: nameSchema,
    email: emailSchema,
});

/** URL filters. Invalid values fall back to defaults instead of erroring. */
export const accountListSchema = z.object({
    q: z.string().trim().max(100).catch(""),
    status: accountStatusSchema.optional().catch(undefined),
    page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
