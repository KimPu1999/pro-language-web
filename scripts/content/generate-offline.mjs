import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const coursesRoot = path.join(projectRoot, "apps/platform/content/courses");
const outputPath = path.join(projectRoot, "apps/platform/public/offline/manifest.json");
const courses = [];
for (const slug of fs.readdirSync(coursesRoot).sort()) {
  const dir = path.join(coursesRoot, slug); const coursePath = path.join(dir, "course.json"); const modulesPath = path.join(dir, "modules.json");
  if (!fs.existsSync(coursePath) || !fs.existsSync(modulesPath)) continue;
  const course = JSON.parse(fs.readFileSync(coursePath, "utf8")); if (!course.published) continue;
  const modules = JSON.parse(fs.readFileSync(modulesPath, "utf8")).modules ?? []; const files = [coursePath, modulesPath]; const lessonIds = []; const lessons = [];
  for (const module of modules) for (const lesson of module.lessons ?? []) { const lessonPath = path.join(dir, lesson.content_file); if (fs.existsSync(lessonPath)) { files.push(lessonPath); lessonIds.push(lesson.id); lessons.push(JSON.parse(fs.readFileSync(lessonPath, "utf8"))); } }
  let bytes = 0; for (const file of files) bytes += fs.statSync(file).size; const contentVersion = createHash("sha256").update(JSON.stringify({ courseId: course.id, courseSlug: slug, course, modules, lessons })).digest("hex");
  courses.push({ schemaVersion: 1, courseId: course.id, courseSlug: slug, contentVersion, generatedAt: new Date().toISOString(), languages: ["en", "my"], moduleIds: modules.map((item) => item.id), lessonIds, assets: [], totalBytes: bytes, packageUrl: `/offline/content/${slug}` });
}
fs.mkdirSync(path.dirname(outputPath), { recursive: true }); fs.writeFileSync(outputPath, JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), courses }, null, 2) + "\n");
console.log(JSON.stringify({ courses: courses.length, output: outputPath }, null, 2));
