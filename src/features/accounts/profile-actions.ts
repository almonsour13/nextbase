"use server";

import { revalidatePath } from "next/cache";
import { nameSchema } from "@/features/auth/schemas";
import type { ActionState } from "@/lib/action-state";
import { runAction } from "@/server/infrastructure/actions/run-action";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

/** Shared self-service profile update; this is not administrator account management. */
export async function updateProfileAction(
    formData: FormData,
): Promise<ActionState> {
    return runAction("accounts.update_profile", async () => {
        const { id } = await requireUser();
        const name = nameSchema.parse(formData.get("name"));
        await prisma.user.update({ where: { id }, data: { name } });
        revalidatePath("/", "layout");
        return { ok: true, message: "Profile saved." };
    });
}
