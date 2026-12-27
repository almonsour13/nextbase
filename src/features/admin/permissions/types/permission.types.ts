import type { findPermissionsWithRoleCount } from "@/features/admin/permissions/server/permission.repository";
import type { Serialized } from "@/shared/lib/serialize";

/** A list row as the API returns it. */
export type PermissionListItem = Serialized<
    Awaited<ReturnType<typeof findPermissionsWithRoleCount>>[number]
>;
