import { z } from "zod";

/* Field rules shared by authentication, profile and account administration. */

export const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email("Enter a valid email address."));

export const nameSchema = z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be at most 80 characters.");

/** Rules for any password being set. */
export const newPasswordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters.");

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1).max(128),
});

/** Seeded system rows use readable IDs such as "sys_admin", not CUIDs. */
export const idSchema = z.string().min(1).max(64);
