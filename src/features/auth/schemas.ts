import { z } from "zod";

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

const confirmation = { confirmPassword: z.string().max(128) };
const passwordsMatch = (values: {
    password: string;
    confirmPassword: string;
}) => values.password === values.confirmPassword;
const mismatch = {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
};

export const registerSchema = z
    .object({
        name: nameSchema,
        email: emailSchema,
        password: newPasswordSchema,
        ...confirmation,
    })
    .refine(passwordsMatch, mismatch);

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, "Enter your current password.")
            .max(128),
        password: newPasswordSchema,
        ...confirmation,
    })
    .refine(passwordsMatch, mismatch);

export const resetPasswordSchema = z
    .object({
        token: z.string().min(20).max(200),
        password: newPasswordSchema,
        ...confirmation,
    })
    .refine(passwordsMatch, mismatch);
