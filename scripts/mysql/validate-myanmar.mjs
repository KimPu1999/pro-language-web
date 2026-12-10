import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(new URL(".", import.meta.url).pathname, "../..");
const root = path.join(repo, "apps/platform/content/courses/mysql");
const errors = [];
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const mm = (value) => /[က-႟]/.test(String(value ?? ""));
const need = (condition, message) => { if (!condition) errors.push(message); };

const course = read(path.join(root, "course.json"));
need(mm(course.title_mm), "course.title_mm missing Myanmar text");
need(mm(course.description_mm), "course.description_mm missing Myanmar text");
need(mm(course.outcomes_mm), "course.outcomes_mm missing Myanmar text");
const modulesFile = read(path.join(root, "modules.json"));
const lessonFiles = [];
for (const module of modulesFile.modules ?? []) {
  need(mm(module.title_mm), `${module.id}: title_mm missing`);
  need(mm(module.description_mm), `${module.id}: description_mm missing`);
  need(mm(module.learning_objectives_mm), `${module.id}: learning_objectives_mm missing`);
  for (const lesson of module.lessons ?? []) lessonFiles.push({ module, lesson });
}
const examples = read(path.join(root, "examples/lesson-examples.json"));
for (const { module, lesson: entry } of lessonFiles) {
  const file = path.join(root, entry.content_file);
  const lesson = read(file);
  const label = `${module.id}/${entry.id}`;
  need(mm(lesson.title_mm), `${label}: title_mm missing`);
  need(mm(lesson.description_mm), `${label}: description_mm missing`);
  need(mm(lesson.content_mm) && lesson.content_mm.length >= 900, `${label}: content_mm missing or shorter than 900 chars`);
  need(lesson.translation?.myanmar_complete === true, `${label}: translation.myanmar_complete missing`);
  need((lesson.exercises ?? []).length >= 3, `${label}: fewer than 3 exercises`);
  for (const [index, exercise] of (lesson.exercises ?? []).entries()) {
    need(mm(exercise.title_mm) && mm(exercise.instructions_mm) && mm(exercise.expected_result_mm), `${label}: exercise ${index + 1} Myanmar fields missing`);
  }
  for (const [index, question] of (lesson.quiz?.questions ?? []).entries()) {
    need(mm(question.prompt_mm) && (question.options_mm ?? []).some(mm) && mm(question.explanation_mm), `${label}: quiz ${index + 1} Myanmar fields missing`);
  }
  need((examples.lessons?.[entry.id] ?? []).length >= 5, `${label}: fewer than 5 lesson examples`);
}
const syntax = read(path.join(root, "syntax/index.json"));
for (const item of syntax.items ?? []) {
  need(item.translation_status === "myanmar-complete", `${item.id}: translation status incomplete`);
  need(mm(item.title_mm) && mm(item.description_mm), `${item.id}: index Myanmar fields missing`);
  const detail = read(path.join(root, item.content_file));
  need(mm(detail.description_mm) && mm(detail.purpose_mm) && mm(detail.common_mistakes_mm), `${item.id}: detail Myanmar fields missing`);
  need((detail.examples ?? []).length >= 5, `${item.id}: fewer than 5 reference examples`);
}
const result = { course: "mysql", modules: modulesFile.modules?.length ?? 0, lessons: lessonFiles.length, lesson_examples: Object.values(examples.lessons ?? {}).reduce((n, list) => n + list.length, 0), references: syntax.items?.length ?? 0, errors, warnings: [], complete: errors.length === 0 };
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;
