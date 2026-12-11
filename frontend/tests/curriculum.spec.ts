import { test, expect } from "@playwright/test";

test.describe("dedicated curriculum views", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      if (!window.localStorage.getItem("curriculum_test_initialized")) {
        window.localStorage.removeItem("codemaster-course-detail-curriculum-preferences-v1");
        window.localStorage.removeItem("codemaster-module-detail-curriculum-preferences-v1");
        window.localStorage.setItem("curriculum_test_initialized", "true");
      }
      window.localStorage.setItem("cm_theme", "light");
    });
  });

  test("course detail filters modules and persists view preferences", async ({ page }) => {
    await page.goto("/courses/c-programming");
    await expect(page.getByRole("heading", { name: "Course curriculum" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search modules" })).toBeVisible();
    await page.getByRole("textbox", { name: "Search modules" }).fill("Introduction");
    await expect(page.getByText("Showing 1 of 20 modules")).toBeVisible();
    await page.getByRole("combobox", { name: "Progress filter" }).selectOption("completed");
    await expect(page.getByRole("heading", { name: "No matching modules" })).toBeVisible();
    await page.getByRole("region", { name: "modules curriculum controls" }).getByRole("button", { name: "Clear filters" }).click();
    const curriculumControls = page.getByRole("region", { name: "modules curriculum controls" });
    await curriculumControls.getByRole("button", { name: "3 columns" }).click();
    await curriculumControls.getByRole("button", { name: "Table view" }).click();
    await expect(page.getByRole("table")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("region", { name: "modules curriculum controls" }).getByRole("button", { name: "Table view" })).toHaveAttribute("aria-pressed", "true");
    const moduleLink = page.locator('a[href="/courses/c-programming/modules/01-introduction-to-programming-c"]').first();
    await expect(moduleLink).toBeVisible();
    await moduleLink.click();
    await expect(page).toHaveURL(/\/courses\/c-programming\/modules\/01-introduction-to-programming-c$/);
  });

  test("module detail filters lessons and preserves dedicated lesson routes", async ({ page }) => {
    await page.goto("/courses/c-programming/modules/01-introduction-to-programming-c");
    await expect(page.getByRole("heading", { name: "Lessons in this module" })).toBeVisible();
    await page.getByRole("textbox", { name: "Search lessons" }).fill("What is");
    await expect(page.getByText(/Showing \d+ of \d+ lessons/)).toBeVisible();
    await page.getByRole("button", { name: "List view" }).click();
    await expect(page.getByRole("link", { name: /Lesson/ }).first()).toBeVisible();
    await page.getByRole("button", { name: "Table view" }).click();
    await expect(page.getByRole("columnheader", { name: "Lesson" })).toBeVisible();
    await page.getByRole("textbox", { name: "Search lessons" }).fill("");
    const lessonLink = page.locator('a[href="/courses/c-programming/learn/01-what-is-programming"]').first();
    await expect(lessonLink).toBeVisible();
    await lessonLink.click();
    await expect(page).toHaveURL(/\/courses\/c-programming\/learn\/01-what-is-programming$/);
  });
});
