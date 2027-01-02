const { test, expect } = require("@playwright/test");

test("Homepage loads successfully", async ({ page }) => {
    const response = await page.goto("./");

    expect(response.ok()).toBeTruthy();

    await expect(page).toHaveTitle(/Abdul Rafay/);

    await expect(page.locator("h1"))
        .toContainText("Abdul Rafay");
});

test("All required sections are visible", async ({ page }) => {
    await page.goto("./");

    const sections = [
        "#about",
        "#skills",
        "#projects",
        "#contact"
    ];

    for (const section of sections) {
        await expect(page.locator(section)).toBeVisible();
    }
});

test("At least three projects are displayed", async ({ page }) => {
    await page.goto("./");

    const projects = page.locator("#projects article");

    const count = await projects.count();

    expect(count).toBeGreaterThanOrEqual(3);

    for (let i = 0; i < count; i++) {
        await expect(projects.nth(i)).toBeVisible();
    }
});

test("Navigation links work correctly", async ({ page }) => {
    await page.goto("./");

    const sections = [
        "about",
        "skills",
        "projects",
        "contact"
    ];

    for (const section of sections) {
        await page.locator(`nav a[href="#${section}"]`).click();

        await expect(page).toHaveURL(
            new RegExp(`#${section}$`)
        );

        await expect(page.locator(`#${section}`))
            .toBeInViewport();
    }
});

test("Professional contact links are correct", async ({ page }) => {
    await page.goto("./");

    await expect(
        page.getByRole("link", { name: "Send Email" })
    ).toHaveAttribute(
        "href",
        "mailto:rafayabdul0755@gmail.com"
    );

    await expect(
        page.getByRole("link", { name: "Open Gmail" })
    ).toHaveAttribute(
        "href",
        "https://mail.google.com/mail/?view=cm&fs=1&to=rafayabdul0755@gmail.com"
    );
});