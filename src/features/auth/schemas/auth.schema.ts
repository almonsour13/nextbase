import { z } from "zod";

import {
    emailSchema,
    nameSchema,
    newPasswordSchema,
} from "@/shared/lib/validation";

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

export const forgotPasswordSchema = z.object({ email: emailSchema });
