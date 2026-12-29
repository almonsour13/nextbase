/*
 * System permissions and roles, plus demo accounts for local development.
 * Super Admin lists no permissions: the authorization check grants it all.
 */

export const permissions = [
    { key: "users.view", category: "Users", name: "View users" },
    { key: "users.manage", category: "Users", name: "Manage users" },
    { key: "users.export", category: "Users", name: "Export accounts" },
    {
        key: "admins.view",
        category: "Administrators",
        name: "View administrators",
    },
    {
        key: "admins.manage",
        category: "Administrators",
        name: "Manage administrators",
    },
    { key: "roles.view", category: "Roles", name: "View roles" },
    {
        key: "roles.manage",
        category: "Roles",
        name: "Create, edit and delete roles",
    },
    { key: "roles.assign", category: "Roles", name: "Assign roles" },
    {
        key: "permissions.view",
        category: "Permissions",
        name: "View permissions",
    },
    {
        key: "permissions.manage",
        category: "Permissions",
        name: "Create, edit and delete permissions",
    },
    { key: "activity.view", category: "Activity", name: "View activity" },
] as const;

type PermissionKey = (typeof permissions)[number]["key"];

export const roles = [
    {
        key: "super_admin",
        name: "Super Admin",
        description:
            "Unrestricted access, including permissions added later. Cannot be changed.",
        permissions: [],
    },
    {
        key: "admin",
        name: "Admin",
        description:
            "Everyday administration: users and read-only access to settings.",
        permissions: [
            "users.view",
            "users.manage",
            "users.export",
            "admins.view",
            "roles.view",
            "permissions.view",
            "activity.view",
        ],
    },
] as const satisfies readonly {
    key: string;
    name: string;
    description: string;
    permissions: readonly PermissionKey[];
}[];

type RoleKey = (typeof roles)[number]["key"];

type SeedAccount = {
    email: string;
    name: string;
    accountRole: "ADMIN" | "USER";
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
    roles: RoleKey[];
};

const account = (
    local: string,
    name: string,
    assigned: RoleKey[],
    overrides: Partial<SeedAccount> = {},
): SeedAccount => ({
    email: `${local}@example.test`,
    name,
    accountRole: "USER",
    status: "ACTIVE",
    roles: assigned,
    ...overrides,
});

const admin = { accountRole: "ADMIN" } as const;

export const accounts: SeedAccount[] = [
    account("admin", "Alex Admin", ["super_admin"], admin),
    account("operations", "Olivia Operations", ["admin"], admin),
    account("content.admin", "Carlos Content", ["admin"], admin),
    account("former.admin", "Fiona Former", ["admin"], {
        ...admin,
        status: "INACTIVE",
    }),

    account("viewer", "Vince Viewer", []),
    account("editor", "Elena Editor", []),
    account("publisher", "Paolo Publisher", []),
    account("analyst", "Ana Analyst", []),
    account("support", "Sam Support", []),
    account("multi", "Mika Multirole", []),
    account("new", "Nico Newcomer", []),
    account("inactive", "Iris Inactive", [], { status: "INACTIVE" }),
    account("suspended", "Sol Suspended", [], { status: "SUSPENDED" }),

    // Enough extra users to try search and pagination.
    ...Array.from({ length: 18 }, (_, index) => {
        const number = String(index + 1).padStart(2, "0");
        return account(
            `member${number}`,
            `Member ${number}`,
            index % 3 === 0 ? [] : [],
        );
    }),
];
