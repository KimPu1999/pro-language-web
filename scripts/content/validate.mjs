import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const errors = [];
const courses = [];
const modules = [];
const lessons = [];
const seenCourseIds = new Set();
const seenModuleIds = new Set();
const seenLessonIds = new Set();
for (const slug of fs.readdirSync(root).sort()) {
  const dir = path.join(root, slug);
  if (!fs.statSync(dir).isDirectory()) continue;
  const coursePath = path.join(dir, "course.json");
  const modulesPath = path.join(dir, "modules.json");
  if (!fs.existsSync(coursePath) || !fs.existsSync(modulesPath)) { errors.push(`${slug}: missing course.json or modules.json`); continue; }
  const course = JSON.parse(fs.readFileSync(coursePath, "utf8"));
  const moduleFile = JSON.parse(fs.readFileSync(modulesPath, "utf8"));
  courses.push(course);
  if (seenCourseIds.has(course.id)) errors.push(`duplicate course id: ${course.id}`); else seenCourseIds.add(course.id);
  for (const module of moduleFile.modules ?? []) {
    modules.push(module);
    if (seenModuleIds.has(module.id)) errors.push(`duplicate module id: ${module.id}`); else seenModuleIds.add(module.id);
    for (const lesson of module.lessons ?? []) {
      const lessonPath = path.join(dir, lesson.content_file);
      lessons.push(lesson);
      if (seenLessonIds.has(lesson.id)) errors.push(`duplicate lesson id: ${lesson.id}`); else seenLessonIds.add(lesson.id);
      if (!fs.existsSync(lessonPath)) errors.push(`${slug}: missing lesson file ${lesson.content_file}`);
      if (!lesson.id || !lesson.slug || !lesson.content_file) errors.push(`${slug}: incomplete lesson metadata`);
    }
  }
}
const result = { courses: courses.length, modules: modules.length, lessons: lessons.length, errors };
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;
