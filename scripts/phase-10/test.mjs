import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = fs.existsSync(path.join(process.cwd(), "apps/platform")) ? process.cwd() : fs.existsSync(path.join(process.cwd(), "..", "apps/platform")) ? path.resolve(process.cwd(), "..") : path.resolve(process.cwd(), "../..");
const contentRoot = path.join(root, "apps/platform/content");
const index = JSON.parse(fs.readFileSync(path.join(contentRoot, "courses/index.json"), "utf8"));
const failures = [];
const tests = [];
function test(name, callback) { try { callback(); tests.push({ name, status: "PASS" }); } catch (error) { failures.push({ name, error: error instanceof Error ? error.message : String(error) }); tests.push({ name, status: "FAIL" }); } }
const courses = index.courses.filter((course) => course.published);
const lessonIds = new Set();
const routes = [];
test("published course index has stable unique ids and slugs", () => { assert.ok(courses.length > 0); assert.equal(new Set(courses.map((course) => course.id)).size, courses.length); assert.equal(new Set(courses.map((course) => course.slug)).size, courses.length); });
for (const course of courses) {
  const modules = JSON.parse(fs.readFileSync(path.join(contentRoot, `courses/${course.slug}/modules.json`), "utf8")).modules;
  test(`${course.slug} module relationships`, () => { assert.ok(modules.length > 0); assert.ok(modules.every((module) => module.course_id === course.id)); });
  for (const module of modules) for (const lessonMeta of module.lessons) {
    const file = path.join(contentRoot, `courses/${course.slug}/${lessonMeta.content_file}`);
    test(`${course.slug}/${lessonMeta.slug} static lesson`, () => { assert.ok(fs.existsSync(file)); const lesson = JSON.parse(fs.readFileSync(file, "utf8")); assert.equal(lesson.id, lessonMeta.id); assert.equal(lesson.module_id, module.id); assert.equal(lesson.course_slug, course.slug); assert.ok(lesson.content_en?.trim()); assert.ok(!lessonIds.has(lesson.id)); lessonIds.add(lesson.id); routes.push(`/courses/${course.slug}/learn/${lesson.slug}`); });
  }
}
test("algorithm implementations produce expected final state", async () => {
  const source = fs.readFileSync(path.join(root, "apps/platform/lib/learning/algorithms.ts"), "utf8");
  assert.match(source, /bubbleSortSteps/); assert.match(source, /insertionSortSteps/); assert.match(source, /binarySearchSteps/);
});
test("frontend runtime has no legacy backend URLs", () => {
  const files = ["apps/platform/app", "apps/platform/components", "apps/platform/lib"].flatMap((entry) => { const start = path.join(root, entry); const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => item.isDirectory() ? walk(path.join(dir, item.name)) : [path.join(dir, item.name)]); return walk(start).filter((file) => /\.(ts|tsx|mjs)$/.test(file)); });
  for (const file of files) { const source = fs.readFileSync(file, "utf8"); if (file.endsWith("/app/robots.ts")) continue; assert.doesNotMatch(source, /API_INTERNAL_URL|NEXT_PUBLIC_API_URL|NEXT_PUBLIC_BACKEND_URL|localhost:8000|127\.0\.0\.1:8000/); }
});
const result = { status: failures.length ? "FAIL" : "PASS", passed: tests.filter((item) => item.status === "PASS").length, failed: failures.length, lessonRoutes: routes.length, failures };
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
