import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const viewports = [320, 360, 375, 390, 414, 430, 640, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920];
const baseRoutes = ["/", "/courses", "/about", "/contact", "/terms", "/privacy"];
const screenshotDir = path.resolve(process.cwd(), "../docs/responsive-audit/screenshots");
const resultFile = path.resolve(process.cwd(), "../docs/responsive-audit/responsive-results.json");

type LayoutResult = {
  route: string;
  width: number;
  height: number;
  ok: boolean;
  clientWidth: number;
  scrollWidth: number;
  offenders: string[];
  pageErrors: string[];
};

async function layoutResult(page: Page, route: string, width: number, height: number): Promise<LayoutResult> {
  const pageErrors: string[] = [];
  const onPageError = (error: Error) => pageErrors.push(error.message);
  page.on("pageerror", onPageError);
  await page.setViewportSize({ width, height });
  const response = await page.goto(route, { waitUntil: "commit", timeout: 15_000 }).catch(() => null);
  await page.waitForLoadState("domcontentloaded", { timeout: 5_000 }).catch(() => undefined);
  await page.waitForTimeout(75);
  const result = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("body *"));
    const offenders = elements.flatMap((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return [];
      if (element.getAttribute("aria-hidden") === "true") return [];
      const style = getComputedStyle(element);
      const scroller = element.closest<HTMLElement>("[style*='overflow-x'], [class*='overflow-x-auto'], [class*='overflow-auto'], [class*='overflow-scroll']");
      const intentional = scroller ? scroller !== element && scroller.scrollWidth > scroller.clientWidth + 1 : false;
      if (intentional || (rect.left >= -1 && rect.right <= viewport + 1)) return [];
      const label = element.getAttribute("aria-label") || element.id || element.className.toString().split(" ").slice(0, 3).join(".");
      return [`${element.tagName.toLowerCase()}${label ? `.${label}` : ""} [${Math.round(rect.left)},${Math.round(rect.right)}]`];
    });
    return {
      clientWidth: viewport,
      scrollWidth: document.documentElement.scrollWidth,
      offenders: Array.from(new Set(offenders)).slice(0, 12),
    };
  });
  page.off("pageerror", onPageError);
  return {
    route,
    width,
    height,
    ok: response !== null && response.status() < 400 && result.scrollWidth <= result.clientWidth + 1 && result.offenders.length === 0 && pageErrors.length === 0,
    ...result,
    pageErrors,
  };
}

test.describe.configure({ mode: "serial" });
test.setTimeout(300_000);

test("public routes stay within the viewport across the responsive matrix", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cm_theme", "light");
    window.localStorage.setItem("cm_locale", "en");
    window.localStorage.removeItem("cm_course_view");
  });
  const results: LayoutResult[] = [];
  await page.goto("/courses/c-programming", { waitUntil: "domcontentloaded" });
  const moduleRoute = await page.locator('a[href^="/courses/c-programming/modules/"]').first().getAttribute("href");
  let lessonRoute: string | null = null;
  if (moduleRoute) {
    await page.goto(moduleRoute, { waitUntil: "domcontentloaded" });
    lessonRoute = await page.locator('a[href^="/courses/c-programming/learn/"]').first().getAttribute("href");
  }
  const routes = [...baseRoutes, "/courses/c-programming", moduleRoute, lessonRoute].filter((route): route is string => Boolean(route));

  for (const route of routes) {
    for (const width of viewports) {
      results.push(await layoutResult(page, route, width, width < 640 ? 844 : 900));
    }
  }

  fs.mkdirSync(screenshotDir, { recursive: true });
  const screenshots = [
    ["home-light-mobile-390.png", "/", 390, 844],
    ["home-light-desktop-1440.png", "/", 1440, 900],
    ["courses-grid-mobile-390.png", "/courses", 390, 844],
    ["courses-tablet-768.png", "/courses", 768, 900],
    ["courses-desktop-1280.png", "/courses", 1280, 900],
    ["course-detail-mobile-390.png", "/courses/c-programming", 390, 844],
    ["module-detail-tablet-768.png", moduleRoute ?? "/courses/c-programming", 768, 900],
    ["lesson-detail-desktop-1440.png", lessonRoute ?? "/courses/c-programming", 1440, 900],
    ["contact-mobile-390.png", "/contact", 390, 844],
  ] as const;
  const screenshotFiles = [...screenshots.map(([file]) => file), "mobile-menu-short-height-390x560.png"];
  for (const [file, route, width, height] of screenshots) {
    await page.setViewportSize({ width, height });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page.screenshot({ path: path.join(screenshotDir, file), fullPage: true });
  }

  fs.mkdirSync(path.dirname(resultFile), { recursive: true });
  fs.writeFileSync(resultFile, `${JSON.stringify({ generatedAt: new Date().toISOString(), viewports, routes, results, screenshots: screenshotFiles }, null, 2)}\n`);

  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const menuButton = page.locator('button[aria-controls="mobile-navigation"]');
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  const menuResult = await page.evaluate(() => ({ clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
  expect(menuResult.scrollWidth).toBeLessThanOrEqual(menuResult.clientWidth + 1);
  await page.screenshot({ path: path.join(screenshotDir, "mobile-menu-short-height-390x560.png"), fullPage: true });

  fs.writeFileSync(resultFile, `${JSON.stringify({ generatedAt: new Date().toISOString(), viewports, routes, results, screenshots: screenshotFiles }, null, 2)}\n`);
  const failures = results.filter((result) => !result.ok);
  expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
});

test("course catalog keeps internal table scrolling without page overflow", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cm_theme", "light");
    window.localStorage.removeItem("codemaster-course-catalog-preferences-v1");
  });
  let hasInternalScroller = false;
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/courses", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    const tableView = page.getByRole("button", { name: "Table view" });
    await expect(tableView).toBeVisible();
    await tableView.click();
    await expect(tableView).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("table")).toBeVisible();
    const result = await page.evaluate(() => ({ clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, tableScrollers: Array.from(document.querySelectorAll<HTMLElement>("div")).filter((element) => element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX === "auto").length }));
    expect(result.scrollWidth).toBeLessThanOrEqual(result.clientWidth + 1);
    hasInternalScroller ||= result.tableScrollers > 0;
  }
  expect(hasInternalScroller).toBe(true);
});

test("theme, locale, and typography preferences survive responsive rendering", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    if (!window.localStorage.getItem("responsive_theme_initialized")) {
      window.localStorage.setItem("cm_theme", "dark");
      window.localStorage.setItem("responsive_theme_initialized", "true");
    }
    window.localStorage.setItem("cm_font_size", "18px");
    if (!window.localStorage.getItem("responsive_locale_initialized")) {
      document.cookie = "cm_locale=my; Path=/";
      window.localStorage.setItem("responsive_locale_initialized", "true");
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  await expect.poll(() => page.locator("html").getAttribute("data-theme")).toBe("dark");
  await expect.poll(() => page.locator("html").getAttribute("lang")).toBe("my");
  await expect.poll(() => page.locator("html").evaluate((element) => getComputedStyle(element).getPropertyValue("--font-size-body").trim())).toBe("18px");
  await page.evaluate(() => { window.localStorage.setItem("cm_theme", "system"); document.cookie = "cm_locale=en; Path=/"; });
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect.poll(() => page.locator("html").getAttribute("data-theme")).toBe("dark");
  await expect.poll(() => page.locator("html").getAttribute("lang")).toBe("en");
  expect(await page.evaluate(() => window.localStorage.getItem("cm_theme"))).toBe("system");
});
