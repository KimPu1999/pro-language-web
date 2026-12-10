import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(new URL(".", import.meta.url).pathname, "../..");
const root = path.join(repo, "apps/platform/content/courses/next-js");
const errors = [];
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const mm = (value) => /[က-႟]/.test(String(value ?? ""));
const need = (condition, message) => { if (!condition) errors.push(message); };
const course = read(path.join(root, "course.json"));
need(mm(course.title_mm) && mm(course.description_mm) && mm(course.outcomes_mm), "course Myanmar metadata missing");
const modules = read(path.join(root, "modules.json"));
const lessonEntries = [];
for (const module of modules.modules ?? []) {
  need(mm(module.title_mm) && mm(module.description_mm) && mm(module.learning_objectives_mm), `${module.id}: module Myanmar fields missing`);
  for (const entry of module.lessons ?? []) lessonEntries.push({ module, entry });
}
const examples = read(path.join(root, "examples/lesson-examples.json"));
for (const { module, entry } of lessonEntries) {
  const lesson = read(path.join(root, entry.content_file)); const label = `${module.id}/${entry.id}`;
  need(mm(lesson.title_mm) && mm(lesson.description_mm), `${label}: lesson Myanmar metadata missing`);
  need(mm(lesson.content_mm) && lesson.content_mm.length >= 900, `${label}: content_mm missing/short`);
  need(lesson.translation?.myanmar_complete === true, `${label}: translation incomplete`);
  need((lesson.exercises ?? []).length >= 3, `${label}: fewer than 3 exercises`);
  for (const [i, exercise] of (lesson.exercises ?? []).entries()) need(mm(exercise.title_mm) && mm(exercise.instructions_mm) && mm(exercise.expected_result_mm), `${label}: exercise ${i + 1} Myanmar fields missing`);
  for (const [i, question] of (lesson.quiz?.questions ?? []).entries()) need(mm(question.prompt_mm) && (question.options_mm ?? []).some(mm) && mm(question.explanation_mm), `${label}: quiz ${i + 1} Myanmar fields missing`);
  need((examples.lessons?.[entry.id] ?? []).length >= 5, `${label}: fewer than 5 examples`);
}
const syntax = read(path.join(root, "syntax/index.json"));
for (const item of syntax.items ?? []) { need(item.translation_status === "myanmar-complete", `${item.id}: translation incomplete`); need(mm(item.title_mm) && mm(item.description_mm), `${item.id}: index Myanmar fields missing`); const detail = read(path.join(root, item.content_file)); need(mm(detail.description_mm) && mm(detail.purpose_mm) && mm(detail.common_mistakes_mm), `${item.id}: detail Myanmar fields missing`); need((detail.examples ?? []).length >= 5, `${item.id}: fewer than 5 reference examples`); }
const result = { course: course.slug, modules: modules.modules?.length ?? 0, lessons: lessonEntries.length, lesson_examples: Object.values(examples.lessons ?? {}).reduce((n, list) => n + list.length, 0), references: syntax.items?.length ?? 0, errors, warnings: [], complete: errors.length === 0 };
console.log(JSON.stringify(result, null, 2)); if (errors.length) process.exitCode = 1;
