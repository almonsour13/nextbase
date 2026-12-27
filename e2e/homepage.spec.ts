import { expect, test } from "@playwright/test";

test("public homepage presents the application foundation", async ({
    page,
}) => {
    await page.goto("/");

    await expect(
        page.getByRole("heading", {
            name: "A solid starting point for your next application.",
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
