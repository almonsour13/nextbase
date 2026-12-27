/*
 * Demo data for local development. Edit these lists to suit your project.
 * Roles and permissions here are application permissions: they do not give
 * administrator access, which comes only from `accountRole`.
 */

export const permissions = [
    {
        key: "dashboard.view",
        category: "Dashboard",
        name: "View dashboard",
        description: "Open the dashboard.",
    },
    {
        key: "reports.view",
        category: "Reports",
        name: "View reports",
        description: "Open and read reports.",
    },
    {
        key: "reports.export",
        category: "Reports",
        name: "Export reports",
        description: "Download report data.",
    },
    {
        key: "content.create",
        category: "Content",
        name: "Create content",
        description: "Draft new content.",
    },
    {
        key: "content.edit",
        category: "Content",
        name: "Edit content",
        description: "Change existing content.",
    },
    {
        key: "content.publish",
        category: "Content",
        name: "Publish content",
        description: "Make content visible to others.",
    },
    {
        key: "support.view",
        category: "Support",
        name: "View support requests",
        description: "Read requests from users.",
    },
    {
        key: "support.reply",
        category: "Support",
        name: "Reply to support requests",
        description: "Answer requests from users.",
    },
] as const;

type PermissionKey = (typeof permissions)[number]["key"];

export const roles = [
    {
        key: "viewer",
        name: "Viewer",
        description: "Read-only access.",
        permissions: ["dashboard.view", "reports.view"],
    },
    {
        key: "editor",
        name: "Editor",
        description: "Writes and edits content.",
        permissions: ["content.create", "content.edit"],
    },
    {
        key: "publisher",
        name: "Publisher",
        description: "Reviews and publishes content.",
        permissions: ["content.edit", "content.publish"],
    },
    {
        key: "analyst",
        name: "Analyst",
        description: "Works with reports.",
        permissions: ["dashboard.view", "reports.view", "reports.export"],
    },
    {
        key: "support",
        name: "Support agent",
        description: "Helps users.",
        permissions: ["support.view", "support.reply"],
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
    account("admin", "Alex Admin", ["analyst", "publisher"], admin),
    account("operations", "Olivia Operations", ["support", "analyst"], admin),
    account("content.admin", "Carlos Content", ["publisher"], admin),
    account("former.admin", "Fiona Former", [], {
        ...admin,
        status: "INACTIVE",
    }),

    account("viewer", "Vince Viewer", ["viewer"]),
    account("editor", "Elena Editor", ["editor"]),
    account("publisher", "Paolo Publisher", ["publisher"]),
    account("analyst", "Ana Analyst", ["analyst"]),
    account("support", "Sam Support", ["support"]),
    account("multi", "Mika Multirole", ["editor", "analyst", "support"]),
    account("new", "Nico Newcomer", []),
    account("inactive", "Iris Inactive", ["viewer"], { status: "INACTIVE" }),
    account("suspended", "Sol Suspended", ["editor"], { status: "SUSPENDED" }),

    // Enough extra users to try search and pagination.
    ...Array.from({ length: 18 }, (_, index) => {
        const number = String(index + 1).padStart(2, "0");
        return account(
            `member${number}`,
            `Member ${number}`,
            index % 3 === 0 ? ["viewer"] : [],
        );
    }),
];
