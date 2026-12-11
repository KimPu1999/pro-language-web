import { test, expect } from "@playwright/test";

test.describe("shared learning navigation", () => {
  test("searches modules, switches to a valid lesson, and filters dependent lessons", async ({ page }) => {
    await page.goto("/courses/c-programming/learn/01-what-is-programming");
    await expect(page.getByTestId("learning-navigation")).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Current module" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Current lesson" })).toBeVisible();

    await page.getByRole("combobox", { name: "Current module" }).click();
    await page.getByRole("textbox", { name: "Search modules" }).fill("Variables");
    const variableModule = page.getByRole("option").filter({ hasText: "Variables" }).first();
    await expect(variableModule).toBeVisible();
    await variableModule.click();
    await expect(page).toHaveURL(/\/courses\/c-programming\/learn\/04-declaring-and-initializing-variables$/);

    await page.getByRole("combobox", { name: "Current lesson" }).click();
    await page.getByRole("textbox", { name: "Search lessons" }).fill("Declaring");
    await expect(page.getByRole("option").filter({ hasText: "Declaring and Initializing Variables" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("combobox", { name: "Current lesson" })).toHaveAttribute("aria-expanded", "false");
  });

  test("keeps the selected lesson while switching English and Burmese across courses", async ({ page }) => {
    await page.goto("/courses/python/learn/01-what-is-python");
    await expect(page).toHaveURL(/\/courses\/python\/learn\/01-what-is-python$/);
    await page.getByRole("button", { name: "MM" }).click();
    await expect(page).toHaveURL(/\/courses\/python\/learn\/01-what-is-python$/);
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await page.goto("/courses/c-programming/learn/01-what-is-programming");
    await expect(page).toHaveURL(/\/courses\/c-programming\/learn\/01-what-is-programming$/);
  });
});
