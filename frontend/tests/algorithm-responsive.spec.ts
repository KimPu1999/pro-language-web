import { test, expect } from "@playwright/test";

const viewports = [320, 360, 375, 390, 414, 430, 640, 768, 820, 1024, 1280, 1440, 1920];

test.setTimeout(300_000);

test.describe("algorithm lesson responsive visualizer", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("cm_theme", "light");
    });
  });

  test("keeps the visualization and controls inside every required viewport", async ({ page }) => {
    for (const width of viewports) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/courses/algorithms/learn/01-linear-search");
      await page.getByRole("tab", { name: "Practice" }).click();
      await expect(page.getByRole("heading", { name: "Algorithm Visualizer" })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("button", { name: "Step forward" })).toBeVisible({ timeout: 20_000 });
      const result = await page.evaluate(() => {
        const offenders = [...document.querySelectorAll<HTMLElement>("*")].filter(element => {
          const style = getComputedStyle(element);
          return element.scrollWidth > element.clientWidth + 1 && !["auto", "scroll"].includes(style.overflowX);
        }).slice(0, 8).map(element => ({ tag: element.tagName, className: element.className, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));
        return { viewport: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth, offenders };
      });
      expect(result.documentWidth, `document overflow at ${width}px: ${JSON.stringify(result.offenders)}`).toBeLessThanOrEqual(result.viewport + 1);
      if (width === 390) await page.screenshot({ path: "../reports/lesson-responsive-fix/screenshots/algorithm-390-light.png", fullPage: true });
    }
  });
});
