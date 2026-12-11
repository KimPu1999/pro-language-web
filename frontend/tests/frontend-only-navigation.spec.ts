import { test, expect } from "@playwright/test";

const lessonPath = "/courses/c-programming/learn/01-what-is-programming";

test("public lesson navigation does not call optional account APIs", async ({ page }) => {
  const accountRequests: string[] = [];
  page.on("request", request => {
    if (/\/api\/v1\/(me\/|notebook\/)/.test(request.url())) accountRequests.push(request.url());
  });

  const startedAt = Date.now();
  const response = await page.goto(lessonPath, { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Open lesson notes" })).toBeVisible();
  await page.getByRole("button", { name: "Open lesson notes" }).click();
  await expect(page.getByRole("dialog", { name: "Lesson notes" })).toBeVisible();

  expect(response?.status()).toBeLessThan(400);
  expect(accountRequests).toEqual([]);
  expect(Date.now() - startedAt).toBeLessThan(15_000);
});

test("public course and module pages use local progress without account APIs", async ({ page }) => {
  const accountRequests: string[] = [];
  page.on("request", request => {
    if (/\/api\/v1\/(me\/|notebook\/)/.test(request.url())) accountRequests.push(request.url());
  });

  for (const route of ["/courses/c-programming", "/courses/c-programming/modules/01-introduction-to-programming-c"]) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(400);
  }

  expect(accountRequests).toEqual([]);
});
