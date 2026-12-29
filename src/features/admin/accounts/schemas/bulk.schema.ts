import { z } from "zod";

import { idSchema } from "@/shared/lib/validation";

const ids = z.array(idSchema).min(1).max(50);

export const bulkAccountSchema = z.discriminatedUnion("action", [
    z.object({ action: z.literal("activate"), ids }),
    z.object({ action: z.literal("deactivate"), ids }),
    z.object({ action: z.literal("assignRole"), ids, roleId: idSchema }),
]);

export type BulkAccountInput = z.infer<typeof bulkAccountSchema>;
