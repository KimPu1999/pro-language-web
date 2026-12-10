import { test, expect } from "@playwright/test";

test.describe("professional lesson learning experience", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("cm_theme", "light");
      if (!window.localStorage.getItem("lesson_experience_test_initialized")) {
        window.localStorage.removeItem("cm_font_size");
        window.localStorage.removeItem("cm_reading_width");
        window.localStorage.setItem("lesson_experience_test_initialized", "true");
      }
    });
  });

  test("opens a dedicated lesson with content-backed tabs and copyable source", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://localhost:3000" });
    await page.goto("/courses/c-programming/learn/01-what-is-programming");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Current module" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Current lesson" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Learn" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tab", { name: "Examples" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Practice" })).toBeVisible();

    await page.getByRole("tab", { name: "Examples" }).click();
    await expect(page.getByRole("tabpanel", { name: "Examples" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy code" }).first()).toBeVisible();
    await page.getByRole("button", { name: "Copy code" }).first().click();
    await expect(page.getByRole("button", { name: "Code copied" }).first()).toBeVisible();

    await page.getByRole("tab", { name: "Practice" }).click();
    await expect(page.getByRole("tabpanel", { name: "Practice" })).toBeVisible();
    const quizTab = page.getByRole("tab", { name: "Quiz" });
    if (await quizTab.count()) {
      await quizTab.click();
      await expect(page.getByRole("tabpanel", { name: "Quiz" })).toBeVisible();
    }
  });

  test("persists reading settings and keeps the lesson usable on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/courses/c-programming/learn/01-what-is-programming");
    await page.getByRole("button", { name: "Reading settings" }).click();
    await page.getByLabel("Text size").selectOption("18px");
    await page.getByLabel("Reading width").selectOption("760px");
    await expect.poll(() => page.locator("html").evaluate(element => ({ size: getComputedStyle(element).getPropertyValue("--font-size-body").trim(), width: getComputedStyle(element).getPropertyValue("--lesson-reading-width").trim() }))).toEqual({ size: "18px", width: "760px" });
    await page.reload();
    await expect.poll(() => page.locator("html").evaluate(element => ({ size: getComputedStyle(element).getPropertyValue("--font-size-body").trim(), width: getComputedStyle(element).getPropertyValue("--lesson-reading-width").trim() }))).toEqual({ size: "18px", width: "760px" });
    const overflow = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: window.innerWidth }));
    expect(overflow.document).toBeLessThanOrEqual(overflow.viewport + 1);
    await expect(page.locator('[data-testid="lesson-tabs"]').first()).toBeVisible();
  });
});
