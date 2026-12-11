import { test, expect } from "@playwright/test";

test.describe("static syntax reference system", () => {
  test("searches the course catalog and opens five progressive examples", async ({ page }) => {
    await page.goto("/courses/c-programming/syntax");
    await expect(page.getByRole("heading", { name: "Syntax reference", exact: true })).toBeVisible();
    await expect(page.getByText("5 references", { exact: true })).toBeVisible();
    await page.getByRole("textbox", { name: "Search syntax references" }).fill("pointers");
    await expect(page.getByRole("heading", { name: "Variables and pointers", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Open reference" }).click();
    await expect(page.getByRole("heading", { name: "Variables and pointers", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Examples" })).toBeVisible();
    await expect(page.getByRole("button", { name: "05", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "05", exact: true }).click();
    await expect(page.locator('[data-testid="syntax-example"]')).toContainText("Example 05");
  });

  test("uses static lesson links in the Syntax tab", async ({ page }) => {
    await page.goto("/courses/advanced-java/learn/01-what-makes-java-enterprise");
    await expect(page.getByRole("tab", { name: "Syntax" })).toBeVisible();
    await page.getByRole("tab", { name: "Syntax" }).click();
    await expect(page.getByRole("heading", { name: "What Makes Java Enterprise? syntax link", exact: true })).toBeVisible();
    await expect(page.getByText("Example 5", { exact: false })).toBeVisible();
  });

  test("resolves authored syntax lessons without legacy reference IDs", async ({ page }) => {
    await page.goto("/courses/data-structures/learn/01-arrays-and-dynamic-arrays");
    await expect(page.getByRole("tab", { name: "Syntax" })).toBeVisible();
    await page.getByRole("tab", { name: "Syntax" }).click();
    await expect(page.getByRole("heading", { name: "Arrays and dynamic arrays", exact: true })).toBeVisible();
    await expect(page.getByText("This lesson has authored syntax guidance", { exact: false })).not.toBeVisible();
  });
});
