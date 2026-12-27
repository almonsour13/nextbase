import { z } from "zod";

import { keySchema } from "@/features/admin/permissions/schemas/permission.schema";

export const roleInputSchema = z.object({
    name: z.string().trim().min(2).max(80),
    key: keySchema,
    description: z.string().trim().max(240).optional(),
});

export const roleUpdateSchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(240).optional(),
    permissionIds: z.array(z.string().cuid()).max(500),
});
