import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const contentRoot = path.join(root, "apps/platform/content/courses");
const index = JSON.parse(fs.readFileSync(path.join(contentRoot, "index.json"), "utf8"));
const baseUrl = process.env.ROUTE_AUDIT_BASE_URL ?? "http://127.0.0.1:3100";
const staticPages = ["/", "/courses", "/skills", "/learning-paths", "/projects", "/exercises", "/quizzes", "/practice", "/playground", "/challenges", "/interview", "/roadmaps", "/visualizers", "/glossary", "/dashboard", "/bookmarks", "/notes", "/downloads", "/portfolio", "/resume", "/certificates", "/achievements", "/goals", "/settings", "/about", "/contact", "/privacy", "/terms", "/community", "/careers", "/tools", "/offline", "/search", "/admin", "/admin/dashboard", "/admin/courses", "/admin/modules", "/admin/lessons", "/admin/exercises", "/admin/quizzes", "/admin/projects", "/admin/media", "/admin/translations", "/admin/pages", "/admin/navigation", "/admin/curriculum", "/admin/drafts", "/admin/validation", "/admin/publishing", "/admin/settings", "/admin/content-coverage"];
const routes = new Set(staticPages);
const discoveredRoutes = new Set(staticPages);
const representativeRoutes = new Set();
const published = index.courses.filter((course) => course.published);
for (const course of published) {
  const courseRoute = `/courses/${course.slug}`;
  routes.add(courseRoute); discoveredRoutes.add(courseRoute);
  const modules = JSON.parse(fs.readFileSync(path.join(contentRoot, course.slug, "modules.json"), "utf8")).modules;
  for (const module of modules) for (const lesson of module.lessons) {
    const lessonRoute = `/courses/${course.slug}/learn/${lesson.slug}`;
    routes.add(lessonRoute); discoveredRoutes.add(lessonRoute);
    const record = JSON.parse(fs.readFileSync(path.join(contentRoot, course.slug, lesson.content_file), "utf8"));
    for (const exercise of record.exercises ?? []) { const route = `/exercises/${course.slug}/${exercise.slug}`; discoveredRoutes.add(route); if (!representativeRoutes.size || representativeRoutes.size < 12) representativeRoutes.add(route); }
    if (record.quiz) { const route = `/quizzes/${course.slug}-${record.quiz.id}`; discoveredRoutes.add(route); if (![...representativeRoutes].some((item) => item.startsWith("/quizzes/"))) representativeRoutes.add(route); }
  }
}
for (const course of published) {
  const modules = JSON.parse(fs.readFileSync(path.join(contentRoot, course.slug, "modules.json"), "utf8")).modules;
  for (const module of modules) for (const lesson of module.lessons) if (/project|capstone|assessment/i.test(`${lesson.title} ${lesson.slug}`)) { const route = `/projects/${course.slug}-${lesson.slug}`; discoveredRoutes.add(route); if (![...representativeRoutes].some((item) => item.startsWith("/projects/"))) representativeRoutes.add(route); }
}
for (const route of representativeRoutes) routes.add(route);

async function check(route) {
  try {
    const response = await fetch(new URL(route, baseUrl), { method: "HEAD", redirect: "follow" });
    return { route, status: response.status, ok: response.ok, finalUrl: new URL(response.url).pathname };
  } catch (error) {
    return { route, status: 0, ok: false, error: String(error) };
  }
}
async function checkAll(items, concurrency = Number(process.env.ROUTE_AUDIT_CONCURRENCY ?? 12)) {
  const results = [];
  let cursor = 0;
  async function worker() { while (cursor < items.length) { const index = cursor++; results[index] = await check(items[index]); } }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}
const routeList = [...routes];
const results = await checkAll(routeList);
const invalid = await checkAll(["/definitely-not-a-real-route", "/courses/not-a-real-course", "/courses/html/learn/not-a-real-lesson", "/projects/not-a-real-project"]);
const failed = results.filter((result) => !result.ok);
const invalidPassed = invalid.every((result) => result.status === 404);
const report = { generatedAt: new Date().toISOString(), baseUrl, publishedCourses: published.length, discoveredRoutes: discoveredRoutes.size, routeCount: routeList.length, tested: results.length, passed: results.length - failed.length, failed, representativeRoutes: [...representativeRoutes], invalidRouteChecks: invalid, invalidRoutesReturn404: invalidPassed, status: failed.length || !invalidPassed ? "FAIL" : "PASS" };
const output = path.join(root, "docs/fixes/route-audit.json");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, routeCount: report.routeCount, tested: report.tested, passed: report.passed, failed: failed.length, invalidRoutesReturn404: invalidPassed, output }, null, 2));
if (report.status !== "PASS") process.exitCode = 1;
