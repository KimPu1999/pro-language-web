import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const errors = [];
const summary = { courses: 0, lessons: 0, lesson_sets: 0, course_example_sets: 0, lesson_examples: 0, course_examples: 0 };
const text = value => String(value?.en ?? "").trim();
const requiredLevels = new Set(["beginner", "intermediate", "advanced", "professional"]);
const requiredModes = new Set(["browser", "external", "manual", "conceptual"]);

for (const course of catalog.courses.filter(item => item.published)) {
  const dir = path.join(root, course.slug);
  const modules = JSON.parse(fs.readFileSync(path.join(dir, "modules.json"), "utf8"));
  const lessonFile = path.join(dir, "examples", "lesson-examples.json");
  const courseFile = path.join(dir, "examples", "course-examples.json");
  summary.courses += 1;
  if (!fs.existsSync(lessonFile) || !fs.existsSync(courseFile)) {
    errors.push(`${course.slug}: missing generated example file`);
    continue;
  }
  const lessonData = JSON.parse(fs.readFileSync(lessonFile, "utf8"));
  const courseExamples = JSON.parse(fs.readFileSync(courseFile, "utf8"));
  summary.course_example_sets += 1;
  if (!Array.isArray(courseExamples) || courseExamples.length < 20) errors.push(`${course.slug}: expected at least 20 course examples, found ${courseExamples.length}`);
  const ids = new Set();
  const slugs = new Set();
  for (const example of courseExamples) {
    summary.course_examples += 1;
    checkExample(example, `${course.slug}:course`, ids, slugs);
    if (example.scope !== "course") errors.push(`${course.slug}: course example ${example.id} has wrong scope`);
  }
  for (const module of modules.modules ?? []) for (const meta of module.lessons ?? []) {
    summary.lessons += 1;
    const list = lessonData.lessons?.[meta.id] ?? lessonData.lessons?.[meta.slug];
    summary.lesson_sets += 1;
    const lessonRecord = JSON.parse(fs.readFileSync(path.join(dir, meta.content_file), "utf8"));
    const total = (lessonRecord.code_examples?.length ?? 0) + (Array.isArray(list) ? list.length : 0);
    if (!Array.isArray(list) || total < 5) {
      errors.push(`${course.slug}/${meta.slug}: expected at least 5 lesson examples, found ${total}`);
      continue;
    }
    summary.lesson_examples += total;
    const lessonIds = new Set();
    const lessonSlugs = new Set();
    for (const example of list) {
      checkExample(example, `${course.slug}/${meta.slug}`, lessonIds, lessonSlugs);
      if (example.scope !== "lesson") errors.push(`${course.slug}/${meta.slug}: lesson example ${example.id} has wrong scope`);
      if (example.lesson_id !== meta.id || example.lesson_slug !== meta.slug) errors.push(`${course.slug}/${meta.slug}: lesson linkage mismatch for ${example.id}`);
    }
  }
}

function checkExample(example, context, ids, slugs) {
  if (!example.id || ids.has(example.id)) errors.push(`${context}: missing or duplicate example id ${example.id ?? ""}`); else ids.add(example.id);
  if (!example.slug || slugs.has(example.slug)) errors.push(`${context}: missing or duplicate example slug ${example.slug ?? ""}`); else slugs.add(example.slug);
  if (!requiredLevels.has(example.level)) errors.push(`${context}/${example.id}: invalid level ${example.level}`);
  if (!requiredModes.has(example.execution_mode)) errors.push(`${context}/${example.id}: invalid execution mode ${example.execution_mode}`);
  if (!example.title || !text(example.title) || !example.objective || !text(example.objective)) errors.push(`${context}/${example.id}: title/objective is empty`);
  if (!example.description || !text(example.description)) errors.push(`${context}/${example.id}: description is empty`);
  if (!Array.isArray(example.explanation) || example.explanation.length === 0 || example.explanation.some(item => !text(item))) errors.push(`${context}/${example.id}: explanation is empty`);
  if (!Array.isArray(example.key_concepts) || example.key_concepts.length === 0) errors.push(`${context}/${example.id}: key_concepts is empty`);
  if (!example.source_provenance) errors.push(`${context}/${example.id}: provenance is missing`);
  if (example.source_code && !example.filename && example.execution_mode !== "conceptual") errors.push(`${context}/${example.id}: source code needs a filename or an explicit conceptual record`);
}

console.log(JSON.stringify({ ...summary, errors: errors.length, valid: errors.length === 0 }, null, 2));
if (errors.length) {
  console.error(errors.slice(0, 30).join("\n"));
  process.exitCode = 1;
}
