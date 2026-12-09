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

test("course catalog supports shared filters, views, columns, pagination, and preferences", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByText(/Showing 1–20 of \d+ courses/)).toBeVisible();

  await expect(page.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "1 columns" }).click();
  await expect(page.getByRole("button", { name: "1 columns" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: /View course/ }).first()).toBeVisible();

  await page.getByRole("button", { name: "Table view" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Course" })).toBeVisible();

  await page.getByLabel("Search courses").fill("no course with this name");
  await expect(page.getByRole("heading", { name: "No matching courses" })).toBeVisible();
  await page.getByRole("region", { name: "Course catalog controls" }).getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("table")).toBeVisible();

  await page.getByLabel("Per page").selectOption("10");
  await expect(page.getByRole("button", { name: "Next page" })).toBeEnabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "Table view" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Per page")).toHaveValue("10");
});

test("course catalog remains usable at mobile and tablet widths", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/courses");
    await expect(page.getByRole("heading", { name: "Courses", exact: true })).toBeVisible();
    const dimensions = await page.evaluate(() => ({ clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    await page.getByRole("button", { name: "Table view" }).click();
    await expect(page.getByRole("table")).toBeVisible();
  }
});
