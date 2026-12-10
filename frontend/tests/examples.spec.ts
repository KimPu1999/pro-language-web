import { test, expect } from "@playwright/test";

test.describe("lesson and course practical examples", () => {
  test("filters the dedicated course examples library and opens a detail page", async ({ page }) => {
    await page.goto("/courses/c-programming/examples");
    await expect(page.getByRole("heading", { name: "Practical examples" })).toBeVisible();
    await expect(page.locator("#main-content").getByText("Showing 20 of 20 examples")).toBeVisible();
    await page.getByRole("combobox", { name: "Filter by level" }).selectOption("professional");
    await expect(page.locator("#main-content").getByText("Showing 5 of 20 examples")).toBeVisible();
    await page.getByRole("button", { name: "Table view" }).click();
    await expect(page.getByRole("table")).toBeVisible();
    const firstExample = page.locator('table a[href^="/courses/c-programming/examples/"]').first();
    await expect(firstExample).toBeVisible();
    const detailHref = await firstExample.getAttribute("href");
    expect(detailHref).toMatch(/^\/courses\/c-programming\/examples\//);
    await page.goto(detailHref!);
    await expect(page).toHaveURL(/\/courses\/c-programming\/examples\//);
    await expect(page.getByRole("heading", { name: "Scenario", exact: true })).toBeVisible();
    await expect(page.locator("#main-content").getByText("Conceptual worked example")).toBeVisible();
  });

  test("exposes five content-backed examples in the lesson reader", async ({ page }) => {
    await page.goto("/courses/c-programming/learn/01-what-is-programming");
    await page.getByRole("tab", { name: "Examples" }).click();
    await expect(page.getByRole("tabpanel", { name: "Examples" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Choose an example" }).locator("option")).toHaveCount(5);
    await page.getByRole("combobox", { name: "Choose an example" }).selectOption({ index: 4 });
    await expect(page.getByText("Practice task")).toBeVisible();
  });
});
