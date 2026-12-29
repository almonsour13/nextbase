import { expect, test, type Page } from "@playwright/test";

/* Same requirements as account-management.spec.ts: disposable database only. */
const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const stamp = Date.now();

test.skip(!adminEmail || !adminPassword, "E2E admin credentials are not set.");

const field = (page: Page, label: string) =>
    page.getByLabel(label, { exact: true }).filter({ visible: true });

async function confirm(page: Page, action: string) {
    await page.getByRole("button", { name: action, exact: true }).click();
    await page
        .getByRole("alertdialog")
        .getByRole("button", { name: action, exact: true })
        .click();
}

test("profile save, role unassignment and role and permission deletion", async ({
    page,
}) => {
    await page.goto("/login");
    await field(page, "Email address").fill(adminEmail!);
    await field(page, "Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard$/);

    await page.goto("/admin/account");
    await field(page, "Name").fill(`Admin ${stamp}`);
    await page.getByRole("button", { name: "Save profile" }).click();
    // The sidebar is server-rendered, so this proves the page data refreshed.
    await expect(page.getByRole("complementary")).toContainText(
        `Admin ${stamp}`,
    );

    await page.goto("/admin/permissions");
    await page.getByRole("button", { name: "New permission" }).click();
    await field(page, "Name").fill(`Temp ${stamp}`);
    await field(page, "Key").fill(`temp.key${stamp}`);
    await field(page, "Category").fill("Temporary");
    await page.getByRole("button", { name: "Create permission" }).click();
    await expect(page.getByText(`temp.key${stamp}`)).toBeVisible();

    await page.goto("/admin/roles");
    await page.getByRole("button", { name: "New role" }).click();
    await field(page, "Name").fill(`Temp role ${stamp}`);
    await field(page, "Key").fill(`temp.role${stamp}`);
    await page.getByRole("button", { name: "Create role" }).click();
    await expect(page.getByText(`Temp role ${stamp}`)).toBeVisible();

    await page.goto(`/admin/admins?q=${adminEmail}`);
    await page.getByRole("link", { name: `Admin ${stamp}` }).click();
    await field(page, "Role").selectOption({ label: `Temp role ${stamp}` });
    await page.getByRole("button", { name: "Assign role" }).click();
    await confirm(page, `Remove Temp role ${stamp}`);
    await expect(
        page.getByRole("button", { name: `Remove Temp role ${stamp}` }),
    ).toHaveCount(0);

    await page.goto("/admin/roles");
    await page
        .getByRole("row")
        .filter({ hasText: `Temp role ${stamp}` })
        .getByRole("button", { name: /^Actions for / })
        .click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Delete" })
        .click();
    await expect(page).toHaveURL(/\/admin\/roles\?notice=deleted/);
    await expect(page.getByText(`Temp role ${stamp}`)).toHaveCount(0);

    await page.goto("/admin/permissions");
    await page
        .getByRole("row")
        .filter({ hasText: `temp.key${stamp}` })
        .getByRole("button", { name: /^Actions for / })
        .click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Delete" })
        .click();
    await expect(page.getByText(`temp.key${stamp}`)).toHaveCount(0);

    await page
        .getByRole("button", { name: "Account menu" })
        .filter({ visible: true })
        .click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login/);
});

test("versioned API keeps its documented methods and shapes", async ({
    page,
}) => {
    await page.goto("/login");
    await field(page, "Email address").fill(adminEmail!);
    await field(page, "Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    const api = page.request;

    for (const path of ["admin/roles", "admin/permissions", "dashboard"])
        expect((await api.get(`/api/v1/${path}`)).status(), path).toBe(200);
    const profile = await (await api.get("/api/v1/profile")).json();
    expect(profile.data.email).toBe(adminEmail!.toLowerCase());

    const created = await api.post("/api/v1/admin/roles", {
        data: { name: "API role", key: `api.role${stamp}` },
    });
    expect(created.status()).toBe(201);
    const role = `/api/v1/admin/roles/${(await created.json()).data.id}`;
    const replaced = await api.put(role, {
        data: { name: "API role 2", permissionIds: [] },
    });
    expect((await replaced.json()).data.name).toBe("API role 2");
    expect((await api.delete(role)).status()).toBe(200);
    expect((await api.get(role)).status()).toBe(404);

    const account = await api.post("/api/v1/admin/accounts", {
        data: {
            name: "API user",
            email: `api-${stamp}@example.test`,
            password: "api-user-pass-1",
            accountRole: "USER",
        },
    });
    expect(account.status()).toBe(201);
    const url = `/api/v1/admin/accounts/${(await account.json()).data.id}`;
    const patched = await api.patch(url, { data: { status: "SUSPENDED" } });
    expect((await patched.json()).data.status).toBe("SUSPENDED");
    expect((await api.patch(url, { data: { name: "Only" } })).status()).toBe(
        400,
    );
    expect((await api.patch(url, { data: {} })).status()).toBe(422);
    expect((await api.delete(url)).status()).toBe(200);

    const crossOrigin = await api.post("/api/v1/admin/roles", {
        headers: { origin: "https://evil.example" },
        data: {},
    });
    expect(crossOrigin.status()).toBe(403);
});
