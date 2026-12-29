import { z } from "zod";

import { keySchema } from "@/features/admin/permissions/schemas/permission.schema";

export const roleInputSchema = z.object({
    name: z.string().trim().min(2).max(80),
    key: keySchema,
    description: z.string().trim().max(240).optional(),
    permissionIds: z.array(z.string().min(1).max(64)).max(500).optional(),
});

export const roleUpdateSchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(240).optional(),
    permissionIds: z.array(z.string().min(1).max(64)).max(500),
});

export type RoleFormInput = z.input<typeof roleInputSchema>;
export type RoleFormValues = z.output<typeof roleInputSchema>;
export type RoleUpdate = z.output<typeof roleUpdateSchema>;

export const assignRoleSchema = z.object({
    roleId: z.string().min(1, "Select a role."),
});
