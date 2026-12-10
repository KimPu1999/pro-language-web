import { test, expect } from "@playwright/test";

const lessonPath = "/courses/c-programming/learn/01-what-is-programming";
const widths = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1440];

test.describe("compact lesson header and selectors", () => {
  test("keeps the lesson surface within the viewport matrix", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("cm_theme", "light"));
    await page.goto(lessonPath);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await expect(page.getByTestId("learning-navigation").first()).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const metrics = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        navigationWidth: document.querySelector<HTMLElement>('[data-testid="learning-navigation"]')?.scrollWidth ?? 0,
      }));
      expect(metrics.documentWidth, `document overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewportWidth + 1);
      expect(metrics.navigationWidth, `selector overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewportWidth + 1);
      if (width === 390) await page.screenshot({ path: "../reports/lesson-header-cleanup/lesson-390-light.png", fullPage: false });
    }
  });

  test("preserves selector search and saves completion locally when the API is unavailable", async ({ page }) => {
    await page.route("**/api/v1/**", route => route.abort());
    await page.addInitScript(() => {
      window.localStorage.setItem("cm_theme", "light");
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(lessonPath);
    await page.evaluate(() => window.localStorage.removeItem("cm_learning_progress:c-programming"));

    await page.getByRole("combobox", { name: "Current module" }).click();
    await page.getByRole("textbox", { name: "Search modules" }).fill("Variables");
    await expect(page.getByRole("option").filter({ hasText: "Variables" }).first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("combobox", { name: "Current module" })).toHaveAttribute("aria-expanded", "false");

    await page.getByRole("button", { name: "Complete" }).click();
    await expect(page.getByRole("status")).toContainText("Saved on this device");
    await expect(page.getByRole("button", { name: "Done" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Done" })).toBeVisible();
  });

  test("keeps dark Burmese reading preferences usable on mobile", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("cm_theme", "dark");
      window.localStorage.setItem("cm_font_size", "18px");
      window.localStorage.setItem("cm_font_family", '"Noto Sans Myanmar", sans-serif');
      document.cookie = "cm_locale=my; Path=/";
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(lessonPath);
    await expect(page.getByTestId("learning-navigation").first()).toBeVisible();
    await expect.poll(() => page.locator("html").getAttribute("data-theme")).toBe("dark");
    await expect.poll(() => page.locator("html").evaluate(element => getComputedStyle(element).getPropertyValue("--font-size-body").trim())).toBe("18px");
    const metrics = await page.evaluate(() => ({ documentWidth: document.documentElement.scrollWidth, viewportWidth: window.innerWidth }));
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
  });
});
