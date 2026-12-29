/** System permission keys, matching the system_roles migration. */
export type SystemPermission =
    | "users.view"
    | "users.manage"
    | "users.export"
    | "admins.view"
    | "admins.manage"
    | "roles.view"
    | "roles.manage"
    | "roles.assign"
    | "permissions.view"
    | "permissions.manage"
    | "activity.view";

/** What the current account may do, in a form that can be sent to the browser. */
export type Access = { superAdmin: boolean; keys: string[] };

export const can = (access: Access, ...required: SystemPermission[]) =>
    access.superAdmin || required.every((key) => access.keys.includes(key));

export const managePermission = (accountRole: "ADMIN" | "USER") =>
    accountRole === "ADMIN" ? "admins.manage" : "users.manage";

export const viewPermission = (accountRole: "ADMIN" | "USER") =>
    accountRole === "ADMIN" ? "admins.view" : "users.view";
