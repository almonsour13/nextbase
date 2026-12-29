import type {
    findRoleDetail,
    findRolesWithCounts,
} from "@/features/admin/roles/server/role.repository";
import type { Serialized } from "@/shared/lib/serialize";

/** A list row as the API returns it. */
export type RoleListItem = Serialized<
    Awaited<ReturnType<typeof findRolesWithCounts>>[number]
> & { manageable: boolean };

export type RoleDetail = Serialized<
    NonNullable<Awaited<ReturnType<typeof findRoleDetail>>>
>;
