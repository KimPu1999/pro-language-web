import { test, expect } from "@playwright/test";

const lessonPath = "/courses/c-programming/learn/01-what-is-programming";

test.describe("frontend-only code examples", () => {
  test("does not request the retired runner while reading lesson content", async ({ page }) => {
    const retiredRequests: string[] = [];
    page.on("request", request => {
      if (/\/api\/v1\/(runner\/execute|runner\/languages|lab-workspaces\/.*\/run)/.test(request.url())) retiredRequests.push(request.url());
    });
    await page.goto(lessonPath);
    await page.getByRole("tab", { name: "Examples" }).click();
    await expect(page.getByRole("combobox", { name: "Choose an example" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^(Run code|Start Running)$/i })).toHaveCount(0);
    expect(retiredRequests).toEqual([]);
  });

  test("keeps the example selector inside a narrow mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(lessonPath);
    await page.getByRole("tab", { name: "Examples" }).click();
    const metrics = await page.evaluate(() => ({ documentWidth: document.documentElement.scrollWidth, viewportWidth: window.innerWidth }));
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    const selectorWidth = await page.getByRole("combobox", { name: "Choose an example" }).evaluate(element => element.getBoundingClientRect().width);
    expect(selectorWidth).toBeLessThanOrEqual(metrics.viewportWidth);
  });
});
