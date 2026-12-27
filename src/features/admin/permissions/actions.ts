"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { runAction } from "@/server/infrastructure/actions/run-action";
import * as rbac from "@/server/infrastructure/authorization/management";

const idSchema = z.string().cuid();

function field(data: FormData, key: string) {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
}

const id = (data: FormData, key: string) => idSchema.parse(field(data, key));

const details = (data: FormData) => ({
    name: field(data, "name"),
    key: field(data, "key"),
    description: field(data, "description"),
});

const permissionDetails = (data: FormData) => ({
    ...details(data),
    category: field(data, "category"),
});

async function mutate(
    operation: string,
    message: string,
    change: () => Promise<unknown>,
): Promise<ActionState> {
    return runAction(operation, async () => {
        await change();
        revalidatePath("/admin", "layout");
        return { ok: true, message };
    });
}

export async function createPermissionAction(data: FormData) {
    return mutate("permissions.create", "Permission created.", () =>
        rbac.createPermission(permissionDetails(data)),
    );
}

export async function updatePermissionAction(data: FormData) {
    return mutate("permissions.update", "Permission saved.", () =>
        rbac.updatePermission(
            id(data, "permissionId"),
            permissionDetails(data),
        ),
    );
}

export async function deletePermissionAction(data: FormData) {
    return mutate("permissions.delete", "Permission deleted.", () =>
        rbac.deletePermission(id(data, "permissionId")),
    );
}
