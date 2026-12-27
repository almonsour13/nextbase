import "server-only";

import * as repository from "@/features/profile/server/profile.repository";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { nameSchema } from "@/shared/lib/validation";

export async function getProfile() {
    const { id, name, email, accountRole, createdAt } = await requireUser();
    return { id, name, email, accountRole, createdAt };
}

/** Self-service profile; this is not administrator account management. */
export async function updateProfile(input: { name?: unknown }) {
    const { id } = await requireUser();
    return repository.updateName(id, nameSchema.parse(input.name));
}

export async function hasPassword() {
    const { id } = await requireUser();
    const { passwordHash } = await repository.findPasswordHash(id);
    return Boolean(passwordHash);
}
