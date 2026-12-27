import { z } from "zod";

export const keySchema = z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/);

const categorySchema = z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, " "))
    .pipe(z.string().min(2, "Enter a category.").max(60));

export const permissionDetailsSchema = z.object({
    name: z.string().trim().min(2).max(80),
    category: categorySchema,
    description: z.string().trim().max(240).optional(),
});

// Keys are not editable: application code checks permissions by key.
export const permissionInputSchema = permissionDetailsSchema.extend({
    key: keySchema,
});
