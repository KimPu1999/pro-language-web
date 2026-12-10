import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.join(repoRoot, "apps/platform/content/courses/cybersecurity-fundamentals");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const modules = read(path.join(root, "modules.json")).modules;
const course = read(path.join(root, "course.json"));
const examples = read(path.join(root, "examples/lesson-examples.json")).lessons;
const courseExamples = read(path.join(root, "examples/course-examples.json"));
const syntax = read(path.join(root, "syntax/index.json")).items;
const errors = [];
const warnings = [];
const lessons = [];
const hasMyanmar = value => /[က-႟]/.test(value ?? "");

for (const module of modules) {
  if (!hasMyanmar(module.title_mm) || !module.description_mm || !module.learning_objectives_mm) errors.push(`module missing Myanmar fields: ${module.title}`);
  for (const meta of module.lessons ?? []) {
    const lesson = read(path.join(root, meta.content_file)); lessons.push(lesson);
    const list = examples[lesson.id] ?? [];
    if (!hasMyanmar(lesson.title_mm) || !lesson.description_mm || !lesson.content_mm || lesson.content_mm.length < 900 || !lesson.translation?.myanmar_complete) errors.push(`lesson missing Myanmar content: ${lesson.slug}`);
    if (list.length < 5) errors.push(`lesson below five examples: ${lesson.slug}`);
    if ((lesson.exercises ?? []).length < 3) errors.push(`lesson below three exercises: ${lesson.slug}`);
    list.forEach((item, i) => { if (!item.title_mm || !item.description_mm || !item.explanation_mm || !item.expected_behavior_mm || !item.practice_task_mm) errors.push(`lesson example missing Myanmar fields: ${lesson.slug} #${i + 1}`); });
    (lesson.exercises ?? []).forEach((item, i) => { if (!item.title_mm || !item.description_mm || !item.instructions_mm || !item.expected_result_mm || !item.safety_notes_mm) errors.push(`exercise missing Myanmar fields: ${lesson.slug} #${i + 1}`); });
    (lesson.quiz?.questions ?? []).forEach((item, i) => { if (!item.prompt_mm || !item.options_mm?.length || !item.explanation_mm) errors.push(`quiz missing Myanmar fields: ${lesson.slug} #${i + 1}`); });
  }
}
for (const item of syntax) { const ref = read(path.join(root, item.content_file)); if (!hasMyanmar(item.title_mm) || !item.description_mm || item.translation_status !== "myanmar-complete") errors.push(`reference missing Myanmar fields: ${item.slug}`); if ((ref.examples ?? []).length < 5) errors.push(`reference below five examples: ${item.slug}`); (ref.examples ?? []).forEach((e, i) => { if (!e.title_mm || !e.description_mm || !e.explanation_mm || !e.dry_run_mm || !e.practice_task_mm) errors.push(`reference example missing Myanmar fields: ${item.slug} #${i + 1}`); }); }
courseExamples.forEach(item => { if (!item.title_mm || !item.description_mm || !item.explanation_mm || !item.expected_behavior_mm) errors.push(`course example missing Myanmar fields: ${item.id}`); });
if (!hasMyanmar(course.title_mm) || !course.description_mm || !course.short_description_mm || !course.outcomes_mm?.length || !course.requirements_mm?.length || !course.target_audience_mm || !course.version_note_mm) errors.push("course metadata missing Myanmar fields");
const corpus = lessons.map(l => `${l.title} ${l.description} ${l.content_en}`).join(" ").toLowerCase();
for (const phrase of ["linux", "windows", "network", "cryptography", "tls", "owasp", "siem", "cloud", "kubernetes", "incident response", "digital forensics", "zero trust"]) if (!corpus.includes(phrase)) warnings.push(`curriculum topic not found in English export: ${phrase}`);
const result = { course: course.slug, translation: { modules: modules.length, lessons: lessons.length, lesson_examples: Object.values(examples).reduce((s, x) => s + x.length, 0), course_examples: courseExamples.length, quiz_questions: lessons.reduce((s, l) => s + (l.quiz?.questions?.length ?? 0), 0), exercises: lessons.reduce((s, l) => s + (l.exercises?.length ?? 0), 0), references: syntax.length, reference_examples: syntax.reduce((s, x) => s + x.example_count, 0), errors: errors.length, warnings: warnings.length, complete: errors.length === 0 }, errors, warnings };
const report = path.join(repoRoot, "reports/cybersecurity-fundamentals-myanmar/validation.json"); fs.mkdirSync(path.dirname(report), { recursive: true }); fs.writeFileSync(report, `${JSON.stringify(result, null, 2)}\n`); console.log(JSON.stringify(result, null, 2));
