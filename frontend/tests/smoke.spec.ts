import { test, expect } from "@playwright/test";
test("homepage navigation renders the real course catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Learn programming. Build your future." })).toBeVisible();
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Courses" }).click();
  await expect(page.getByRole("heading", { name: "Courses", exact: true })).toBeVisible();
  await expect(page.getByText("Python").first()).toBeVisible();
  await page.getByLabel("Search courses").fill("C Programming");
  const cProgramming = page.getByRole("link", { name: /C Programming/ }).first();
  await expect(cProgramming).toBeVisible();
  await cProgramming.click();
  await expect(page).toHaveURL(/\/courses\/c-programming$/);
});
