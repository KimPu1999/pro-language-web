import fs from "node:fs";
import path from "node:path";

const root = path.resolve("apps/platform/content/courses/machine-learning");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const mm = (value) => /[က-႟]/.test(String(value ?? ""));
const course = read(path.join(root, "course.json"));
const modules = read(path.join(root, "modules.json"));
const examples = read(path.join(root, "examples/lesson-examples.json"));
const syntax = read(path.join(root, "syntax/index.json"));
const errors = [];
const lessons = [];
if (!mm(course.title_mm) || !mm(course.description_mm) || !mm(course.outcomes_mm)) errors.push("course metadata Burmese coverage missing");
for (const module of modules.modules) {
  if (!mm(module.title_mm) || !mm(module.description_mm) || !mm(module.learning_objectives_mm)) errors.push(`module translation incomplete: ${module.title}`);
  for (const meta of module.lessons ?? []) {
    const lesson = read(path.join(root, meta.content_file)); lessons.push(lesson);
    if (!mm(lesson.title_mm) || !mm(lesson.description_mm) || !mm(lesson.content_mm) || lesson.content_mm.length < 900 || !lesson.translation?.myanmar_complete) errors.push(`lesson translation incomplete: ${lesson.slug}`);
    if ((lesson.exercises ?? []).length < 3) errors.push(`lesson exercises < 3: ${lesson.slug}`);
    for (const exercise of lesson.exercises ?? []) if (!mm(exercise.title_mm) || !mm(exercise.instructions_mm) || !mm(exercise.expected_result_mm)) errors.push(`exercise translation incomplete: ${lesson.slug}`);
    for (const question of lesson.quiz?.questions ?? []) if (!mm(question.prompt_mm) || !mm(question.options_mm) || !mm(question.explanation_mm)) errors.push(`quiz translation incomplete: ${lesson.slug}`);
    if ((examples.lessons[lesson.id] ?? []).length < 5) errors.push(`lesson examples < 5: ${lesson.slug}`);
  }
}
for (const item of syntax.items) { const record = read(path.join(root, item.content_file)); if (item.translation_status !== "myanmar-complete" || !mm(item.title_mm) || !mm(item.description_mm)) errors.push(`reference translation incomplete: ${item.title}`); if (!mm(record.description_mm) || !mm(record.purpose_mm) || !mm(record.common_mistakes_mm)) errors.push(`reference detail translation incomplete: ${item.title}`); if ((record.examples ?? []).length < 5) errors.push(`reference examples < 5: ${item.title}`); }
const result = { course: "machine-learning", modules: modules.modules.length, lessons: lessons.length, lesson_examples: Object.values(examples.lessons).reduce((n, list) => n + list.length, 0), references: syntax.items.length, errors, warnings: [], complete: errors.length === 0 };
console.log(JSON.stringify(result, null, 2));
process.exitCode = errors.length ? 1 : 0;
