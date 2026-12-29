import { z } from "zod";

import {
    emailSchema,
    nameSchema,
    newPasswordSchema,
} from "@/shared/lib/validation";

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

/** PATCH body: any of a name and email pair, status and account role. */
export const patchAccountSchema = z
    .object({
        name: nameSchema.optional(),
        email: emailSchema.optional(),
        status: accountStatusSchema.optional(),
        accountRole: accountRoleSchema.optional(),
    })
    .refine(
        (value) => Object.keys(value).length > 0,
        "Provide at least one field to update.",
    );

/** URL filters. Invalid values fall back to defaults instead of erroring. */
export const accountListSchema = z.object({
    q: z.string().trim().max(100).catch(""),
    status: accountStatusSchema.optional().catch(undefined),
    page: z.coerce.number().int().min(1).max(10_000).catch(1),
    sort: z
        .enum(["name", "createdAt", "lastLoginAt"])
        .optional()
        .catch(undefined),
    dir: z.enum(["asc", "desc"]).optional().catch(undefined),
    size: z.coerce
        .number()
        .pipe(z.union([z.literal(10), z.literal(50)]))
        .optional()
        .catch(undefined),
});
