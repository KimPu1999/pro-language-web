import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.join(repo, "apps/platform/content/courses/spring-boot");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const hasMm = (value) => /[က-႟]/.test(String(value ?? ""));
const errors = [];
const course = read(path.join(root, "course.json"));
const modules = read(path.join(root, "modules.json"));
const examples = read(path.join(root, "examples/lesson-examples.json"));
const courseExamples = read(path.join(root, "examples/course-examples.json"));
const syntax = read(path.join(root, "syntax/index.json"));
const ids = new Set();
const lessons = [];
if (!hasMm(course.title_mm) || !hasMm(course.description_mm) || !Array.isArray(course.outcomes_mm)) errors.push("course Myanmar metadata missing");
for (const module of modules.modules ?? []) {
  if (!hasMm(module.title_mm) || !hasMm(module.description_mm) || !hasMm(module.learning_objectives_mm)) errors.push(`${module.id}: module Myanmar fields missing`);
  if (ids.has(module.id)) errors.push(`${module.id}: duplicate id`); ids.add(module.id);
  for (const meta of module.lessons ?? []) {
    if (ids.has(meta.id)) errors.push(`${meta.id}: duplicate id`); ids.add(meta.id);
    const lesson = read(path.join(root, meta.content_file)); lessons.push(lesson);
    if (!hasMm(lesson.title_mm) || !hasMm(lesson.description_mm) || !hasMm(lesson.content_mm) || lesson.content_mm.length < 900 || lesson.translation?.myanmar_complete !== true) errors.push(`${meta.id}: lesson Myanmar content missing/short`);
    if (!Array.isArray(lesson.official_references) || !lesson.version_compatibility_mm || !lesson.security_notes_mm) errors.push(`${meta.id}: compatibility/security metadata missing`);
    if ((lesson.exercises ?? []).length < 3) errors.push(`${meta.id}: fewer than 3 exercises`);
    for (const x of lesson.exercises ?? []) if (!hasMm(x.title_mm) || !hasMm(x.instructions_mm) || !hasMm(x.expected_result_mm)) errors.push(`${meta.id}: exercise Myanmar fields missing`);
    for (const q of lesson.quiz?.questions ?? []) if (!hasMm(q.prompt_mm) || !q.options_mm?.some(hasMm) || !hasMm(q.explanation_mm)) errors.push(`${meta.id}: quiz Myanmar fields missing`);
    if ((examples.lessons?.[lesson.id] ?? []).length < 5) errors.push(`${meta.id}: fewer than 5 examples`);
  }
}
for (const item of syntax.items ?? []) { const detail = read(path.join(root, item.content_file)); if (item.translation_status !== "myanmar-complete" || !hasMm(item.title_mm) || !hasMm(item.description_mm)) errors.push(`${item.id}: syntax index Myanmar fields missing`); if ((detail.examples ?? []).length < 5 || !hasMm(detail.purpose_mm) || !hasMm(detail.common_mistakes_mm)) errors.push(`${item.id}: syntax detail incomplete`); }
for (const item of courseExamples) if (!hasMm(item.title_mm) || !hasMm(item.description_mm) || !hasMm(item.explanation_mm)) errors.push(`${item.id}: course project Myanmar fields missing`);
const result = { course: course.slug, modules: modules.modules.length, lessons: lessons.length, lesson_examples: Object.values(examples.lessons ?? {}).reduce((n, list) => n + list.length, 0), course_examples: courseExamples.length, syntax_references: syntax.items.length, curriculum_modules: 50, errors, warnings: [], complete: errors.length === 0 };
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;
