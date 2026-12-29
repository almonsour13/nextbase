const labels: Record<string, string> = {
    "account.exported": "Exported accounts",
    "account.password_changed": "Changed a password",
    "account.password_reset": "Reset a password",
    "account.sessions_revoked": "Signed an account out of all devices",
    "permission.created": "Created a permission",
    "permission.updated": "Updated a permission",
    "permission.deleted": "Deleted a permission",
    "role.created": "Created a role",
    "role.updated": "Updated a role",
    "role.deleted": "Deleted a role",
    "user.role_assigned": "Assigned a role",
    "user.role_removed": "Removed a role",
};

/** Plain wording for an audit action, with a readable fallback for new ones. */
export function activityLabel(action: string) {
    if (Object.hasOwn(labels, action)) return labels[action];
    const words = action.replace(/[._]/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Filter choices for the history, matched on the start of the action name. */
export const activityAreas = [
    { value: "accounts", label: "Accounts", prefixes: ["account."] },
    { value: "roles", label: "Roles", prefixes: ["role.", "user.role_"] },
    { value: "permissions", label: "Permissions", prefixes: ["permission."] },
];

export function findActivityArea(value: unknown) {
    return activityAreas.find((area) => area.value === value);
}
