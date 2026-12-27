import { expect, test } from "@playwright/test";

test("unauthenticated visitors are redirected from the dashboard", async ({
    page,
}) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login(?:\?|$)/);
    await expect(
        page.getByRole("heading", { name: "Welcome back" }),
    ).toBeVisible();
});
