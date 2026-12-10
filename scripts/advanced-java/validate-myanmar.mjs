import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.join(repoRoot, "apps/platform/content/courses/advanced-java");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const course = read(path.join(root, "course.json"));
const modules = read(path.join(root, "modules.json")).modules;
const lessonExamples = read(path.join(root, "examples/lesson-examples.json")).lessons;
const courseExamples = read(path.join(root, "examples/course-examples.json"));
const syntax = read(path.join(root, "syntax/index.json")).items;
const errors = [];
const warnings = [];
const lessons = [];
for (const module of modules) {
  if (!/[က-႟]/.test(module.title_mm ?? "") || !module.description_mm || !module.learning_objectives_mm) errors.push(`module missing Myanmar fields: ${module.title}`);
  for (const meta of module.lessons ?? []) {
    const lesson = read(path.join(root, meta.content_file));
    lessons.push(lesson);
    const examples = lessonExamples[lesson.id] ?? [];
    if (!/[က-႟]/.test(lesson.title_mm ?? "") || !lesson.description_mm || !lesson.content_mm || lesson.content_mm.length < 800 || !lesson.translation?.myanmar_complete) errors.push(`lesson missing Myanmar content: ${lesson.slug}`);
    if (examples.length < 5) errors.push(`lesson below five examples: ${lesson.slug}`);
    for (const [index, example] of examples.entries()) if (!example.title_mm || !example.description_mm || !example.explanation_mm || !example.practice_task_mm) errors.push(`lesson example missing Myanmar fields: ${lesson.slug} #${index + 1}`);
    for (const [index, exercise] of (lesson.exercises ?? []).entries()) if (!exercise.title_mm || !exercise.description_mm) errors.push(`exercise missing Myanmar fields: ${lesson.slug} #${index + 1}`);
    for (const [index, question] of (lesson.quiz?.questions ?? []).entries()) if (!question.prompt_mm || !question.options_mm?.length || !question.explanation_mm) errors.push(`quiz missing Myanmar fields: ${lesson.slug} #${index + 1}`);
  }
}
for (const item of syntax) {
  const ref = read(path.join(root, item.content_file));
  if (!item.title_mm || !item.description_mm || item.translation_status !== "myanmar-complete") errors.push(`syntax index missing Myanmar fields: ${item.slug}`);
  if ((ref.examples ?? []).length < 5) errors.push(`syntax below five examples: ${item.slug}`);
  for (const [index, example] of (ref.examples ?? []).entries()) if (!example.title_mm || !example.description_mm || !example.explanation_mm || !example.practice_task_mm) errors.push(`syntax example missing Myanmar fields: ${item.slug} #${index + 1}`);
}
for (const example of courseExamples) if (!example.title_mm || !example.description_mm || !example.explanation_mm) errors.push(`course example missing Myanmar fields: ${example.id}`);
if (!course.title_mm || !course.description_mm || !course.outcomes_mm) errors.push("course metadata missing Myanmar fields");
const corpus = lessons.map(lesson => `${lesson.title} ${lesson.description} ${lesson.content_en}`).join(" ");
for (const [label, phrase] of [["PreparedStatement", "PreparedStatement"], ["virtual threads", "virtual threads"], ["Spring Boot", "Spring Boot"], ["Spring Security", "Spring Security"], ["Testcontainers", "Testcontainers"]]) if (!corpus.toLowerCase().includes(phrase.toLowerCase())) warnings.push(`curriculum topic not found in English export: ${label}`);
const result = { course: course.slug, translation: { modules: modules.length, lessons: lessons.length, lesson_examples: Object.values(lessonExamples).reduce((sum, list) => sum + list.length, 0), course_examples: courseExamples.length, quiz_questions: lessons.reduce((sum, lesson) => sum + (lesson.quiz?.questions?.length ?? 0), 0), exercises: lessons.reduce((sum, lesson) => sum + (lesson.exercises?.length ?? 0), 0), syntax_references: syntax.length, syntax_examples: syntax.reduce((sum, item) => sum + item.example_count, 0), errors: errors.length, warnings: warnings.length, complete: errors.length === 0 }, errors, warnings };
writeReport(result);
console.log(JSON.stringify(result, null, 2));
function writeReport(result) { const file = path.join(repoRoot, "reports/advanced-java-myanmar/validation.json"); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`); }
