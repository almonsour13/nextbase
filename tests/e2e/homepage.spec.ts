import { expect, test } from "@playwright/test";

test("public homepage presents the application foundation", async ({
    page,
}) => {
    await page.goto("/");

    await expect(
        page.getByRole("heading", {
            name: "Manage your people and their access in one place.",
        }),
    ).toBeVisible();

    await expect(
        page.getByRole("link", { name: "Create account" }),
    ).toHaveAttribute("href", "/register");
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute(
        "href",
        "/login",
    );
});
