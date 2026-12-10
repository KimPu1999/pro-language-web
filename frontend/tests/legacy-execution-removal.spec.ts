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

  test("opens compact local notes without an authentication prompt", async ({ page }) => {
    await page.goto(lessonPath);
    await page.evaluate(() => {
      for (const key of Object.keys(window.localStorage)) {
        if (key.startsWith("learn-coding:lesson-note:")) window.localStorage.removeItem(key);
      }
    });
    await page.getByRole("button", { name: "Open lesson notes" }).click();
    await expect(page.getByRole("dialog", { name: "Lesson notes" })).toBeVisible();
    await page.getByRole("textbox", { name: "Lesson note" }).fill("Remember the input/output contract.");
    await page.getByRole("button", { name: "Save note" }).click();
    await expect(page.getByRole("status")).toContainText("Saved on this device");
    await page.getByRole("button", { name: "Close lesson notes" }).click();
    await expect(page.getByRole("dialog", { name: "Lesson notes" })).toHaveCount(0);
    await expect(page.getByText("Sign in to keep private notes linked to this lesson.", { exact: true })).toHaveCount(0);
    await page.reload();
    await page.getByRole("button", { name: "Open lesson notes" }).click();
    await expect(page.getByRole("textbox", { name: "Lesson note" })).toHaveValue("Remember the input/output contract.");
  });
});
