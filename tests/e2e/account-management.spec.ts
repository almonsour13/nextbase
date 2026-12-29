import { expect, test, type Browser, type Page } from "@playwright/test";

/*
 * Needs a migrated database and an administrator:
 *   E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (see docs/testing.md).
 * It creates accounts, so only run it against a disposable database.
 */
const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;

const stamp = Date.now();
const userEmail = `member-${stamp}@example.test`;
const password = "member-pass-123";

test.describe.configure({ mode: "serial" });
test.skip(!adminEmail || !adminPassword, "E2E admin credentials are not set.");

/** Next.js may keep the previous page hidden in the DOM, so match visible fields only. */
const field = (page: Page, label: string) =>
    page.getByLabel(label, { exact: true }).filter({ visible: true });

async function signIn(page: Page, email: string, secret: string) {
    await page.goto("/login");
    await field(page, "Email address").fill(email);
    await field(page, "Password").fill(secret);
    await page.getByRole("button", { name: "Sign in" }).click();
}

async function newPage(browser: Browser) {
    const context = await browser.newContext();
    return context.newPage();
}

async function confirm(page: Page, action: string) {
    await page.getByRole("button", { name: action, exact: true }).click();
    await page
        .getByRole("alertdialog")
        .getByRole("button", { name: action, exact: true })
        .click();
    await expect(page.getByRole("alertdialog")).toBeHidden();
}

let admin: Page;
let member: Page;
let memberUrl: string;

test.beforeAll(async ({ browser }) => {
    admin = await newPage(browser);
    member = await newPage(browser);
});

test("rejects anonymous access to pages and the API", async () => {
    await member.goto("/admin/users");
    await expect(member).toHaveURL(/\/login/);
    expect((await member.request.get("/api/v1/admin/accounts")).status()).toBe(
        401,
    );
});

test("registers a user who cannot reach administration", async () => {
    await member.goto("/register");
    await field(member, "Full name").fill("Morgan Member");
    await field(member, "Email address").fill(userEmail);
    await field(member, "Password").fill(password);
    await field(member, "Confirm password").fill(password);
    await member.getByRole("button", { name: "Create account" }).click();
    await expect(member).toHaveURL(/\/login\?registered=1/);

    await signIn(member, userEmail, "wrong-password");
    await expect(
        member.getByRole("alert").filter({ hasText: "incorrect" }),
    ).toBeVisible();
    await expect(field(member, "Email address")).toHaveValue(userEmail);

    await signIn(member, userEmail, password);
    await expect(member).toHaveURL(/\/dashboard$/);
    await member.goto("/admin/users");
    await expect(member).toHaveURL(/\/dashboard$/);
    expect((await member.request.get("/api/v1/admin/accounts")).status()).toBe(
        403,
    );
});

test("lets an administrator find, edit and create users", async () => {
    await signIn(admin, adminEmail!, adminPassword!);
    await expect(admin).toHaveURL(/\/admin\/dashboard$/);
    for (const path of ["/dashboard", "/dashboard/account", "/admin"]) {
        await admin.goto(path);
        await expect(admin).toHaveURL(/\/admin\/dashboard$/);
    }
    await admin.goto("/admin/users");
    await field(admin, "Search name or email").fill(userEmail);
    await admin.getByRole("link", { name: "Morgan Member" }).click();
    await expect(
        admin.getByRole("heading", { name: "Morgan Member" }),
    ).toBeVisible();
    memberUrl = admin.url();

    await field(admin, "Name").fill("Morgan Edited");
    await admin.getByRole("button", { name: "Save changes" }).click();
    await expect(
        admin.getByRole("heading", { name: "Morgan Edited" }),
    ).toBeVisible();

    await admin.goto("/admin/users/new");
    await field(admin, "Name").fill("Created Person");
    await field(admin, "Email").fill(userEmail);
    await field(admin, "Temporary password").fill(password);
    await admin.getByRole("button", { name: "Create account" }).click();
    await expect(
        admin.getByRole("alert").filter({ hasText: "already exists" }),
    ).toBeVisible();
    await expect(field(admin, "Name")).toHaveValue("Created Person");

    await field(admin, "Email").fill(`created-${stamp}@example.test`);
    await admin.getByRole("button", { name: "Create account" }).click();
    await expect(admin).toHaveURL(/\/admin\/users\/[a-z0-9]+\?notice=created/);
    await confirm(admin, "Delete account");
    await expect(admin).toHaveURL(/\/admin\/users\?notice=deleted/);

    const response = await admin.request.get(
        `/api/v1/admin/accounts?q=${userEmail}`,
    );
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain(userEmail);
    expect(body).not.toMatch(/passwordHash|sessionVersion|scrypt/);
});

test("deactivation ends the user's session and blocks sign-in", async () => {
    await admin.goto(memberUrl);
    await confirm(admin, "Deactivate");
    await expect(admin.getByRole("button", { name: "Activate" })).toBeVisible();

    await member.goto("/dashboard");
    await expect(member).toHaveURL(/\/login/);
    await signIn(member, userEmail, password);
    await expect(
        member.getByRole("alert").filter({ hasText: "not active" }),
    ).toBeVisible();

    await admin.goto("/admin/users?status=INACTIVE");
    await expect(
        admin.getByRole("link", { name: "Morgan Edited" }),
    ).toBeVisible();
    await admin.goto(memberUrl);
    await confirm(admin, "Activate");

    // The old session cookie must not come back to life.
    await member.goto("/dashboard");
    await expect(member).toHaveURL(/\/login/);
});

test("reset links work once and password changes end sessions", async () => {
    await admin.goto(memberUrl);
    await admin.getByRole("button", { name: "Create reset link" }).click();
    const link = await field(
        admin,
        "One-time reset link (shown only now)",
    ).inputValue();

    await member.goto(link);
    await field(member, "New password").fill("reset-pass-456");
    await field(member, "Confirm new password").fill("reset-pass-456");
    await member.getByRole("button", { name: "Set new password" }).click();
    await expect(member).toHaveURL(/\/login\?reset=1/);

    await member.goto(link);
    await field(member, "New password").fill("again-pass-789");
    await field(member, "Confirm new password").fill("again-pass-789");
    await member.getByRole("button", { name: "Set new password" }).click();
    await expect(
        member.getByRole("alert").filter({ hasText: "invalid or has expired" }),
    ).toBeVisible();

    await signIn(member, userEmail, "reset-pass-456");
    await expect(member).toHaveURL(/\/dashboard$/);
    await member.goto("/dashboard/account");
    await field(member, "Current password").fill("reset-pass-456");
    await field(member, "New password").fill("changed-pass-000");
    await field(member, "Confirm new password").fill("changed-pass-000");
    await member.getByRole("button", { name: "Change password" }).click();
    await expect(member).toHaveURL(/\/login\?changed=1/);
    await member.goto("/dashboard");
    await expect(member).toHaveURL(/\/login/);
    await signIn(member, userEmail, "changed-pass-000");
    await expect(member).toHaveURL(/\/dashboard$/);
});

test("manages application roles and administrator access", async () => {
    await admin.goto("/admin/permissions");
    await admin.getByRole("button", { name: "New permission" }).click();
    await field(admin, "Name").fill("Export reports");
    await field(admin, "Key").fill(`reports.export${stamp}`);
    await field(admin, "Category").fill("Dashboard");
    await admin.getByRole("button", { name: "Create permission" }).click();
    await expect(admin.getByText(`reports.export${stamp}`)).toBeVisible();

    await admin.goto("/admin/roles");
    await admin.getByRole("button", { name: "New role" }).click();
    await field(admin, "Name").fill(`Reporter ${stamp}`);
    await field(admin, "Key").fill(`reporter.${stamp}`);
    await admin.getByRole("button", { name: "Create role" }).click();
    await admin
        .getByRole("link", { name: `Reporter ${stamp}`, exact: true })
        .click();

    // Edit the role: rename it and grant the new permission under its category.
    await expect(
        admin.getByRole("heading", { name: `Reporter ${stamp}` }),
    ).toBeVisible();
    await field(admin, "Name").fill(`Reporter ${stamp} edited`);
    const permission = admin
        .getByRole("group", { name: "Dashboard" })
        .getByRole("checkbox", {
            name: new RegExp(`reports\\.export${stamp}`),
        });
    await permission.check();
    await admin.getByRole("button", { name: "Save role" }).click();
    await expect(
        admin.getByRole("heading", { name: `Reporter ${stamp} edited` }),
    ).toBeVisible();
    await admin.reload();
    await expect(permission).toBeChecked();

    await admin.goto("/admin/permissions");
    await admin
        .getByRole("row")
        .filter({ hasText: `reports.export${stamp}` })
        .getByRole("button", { name: "Edit" })
        .click();
    await field(admin, "Category").fill(`Module ${stamp}`);
    await admin.getByRole("button", { name: "Save changes" }).click();
    await expect(admin.getByRole("dialog")).toBeHidden();
    await admin.goto("/admin/permissions");
    await expect(
        admin.getByRole("region", {
            name: `Module ${stamp}`,
            exact: true,
        }),
    ).toContainText(`reports.export${stamp}`);

    await admin.goto(memberUrl);
    await field(admin, "Role").selectOption({
        label: `Reporter ${stamp} edited`,
    });
    await admin.getByRole("button", { name: "Assign role" }).click();
    await expect(
        admin.getByRole("button", { name: `Remove Reporter ${stamp} edited` }),
    ).toBeVisible();

    await confirm(admin, "Make administrator");
    await expect(admin).toHaveURL(/\/admin\/admins\//);
    // Takes effect on the existing session, without signing in again.
    await member.goto("/admin/users");
    await expect(member).toHaveURL(/\/admin\/users$/);
    await confirm(admin, "Remove administrator access");
    await expect(admin).toHaveURL(/\/admin\/users\//);
    await member.goto("/admin/users");
    await expect(member).toHaveURL(/\/dashboard$/);
});

test("protects the signed-in administrator and fits a phone screen", async () => {
    await admin.goto(`/admin/admins?q=${adminEmail}`);
    // An exact cell match: other addresses can contain this one.
    await admin
        .getByRole("row")
        .filter({
            has: admin.getByRole("cell", {
                name: adminEmail!.toLowerCase(),
                exact: true,
            }),
        })
        .getByRole("link")
        .click();
    await expect(
        admin.getByText(/This role is permanent and cannot be changed/),
    ).toBeVisible();
    await expect(admin.getByRole("button", { name: "Deactivate" })).toHaveCount(
        0,
    );

    await admin.setViewportSize({ width: 375, height: 740 });
    for (const path of [
        "/admin/dashboard",
        "/admin/users",
        memberUrl,
        "/admin/account",
        "/admin/roles",
    ]) {
        await admin.goto(path);
        await expect(admin.getByRole("heading", { level: 1 })).toBeVisible();
        const overflow = await admin.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, path).toBeLessThanOrEqual(0);
    }
});
