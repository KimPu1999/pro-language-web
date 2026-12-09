import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const contentRoot = path.resolve(here, "../../apps/platform/content/courses");
const manifest = JSON.parse(fs.readFileSync(path.join(here, "phase-12-manifest.json"), "utf8"));
const index = JSON.parse(fs.readFileSync(path.join(contentRoot, "index.json"), "utf8"));
const errors = [], warnings = [], courses = [], modules = [], lessons = [], examples = [], exercises = [], quizzes = [], questions = [], syntaxReferenceIds = new Set(), projects = [];
let quizQuestionsWithoutAnswerKeys = 0;
const ids = new Map([["course", new Set()], ["module", new Set()], ["lesson", new Set()], ["example", new Set()], ["exercise", new Set()], ["quiz", new Set()], ["question", new Set()]]);
const addId = (type, value, source) => { if (!value) errors.push(`${source}: missing ${type} id`); else if (ids.get(type).has(value)) errors.push(`duplicate ${type} id: ${value}`); else ids.get(type).add(value); };
const sectionRules = [
  ["introduction", /(^|\n)introduction\b/i], ["objectives", /learning objectives/i], ["prerequisites", /prerequisites/i],
  ["theory", /(detailed theory|complete theory|theory and real-world)/i], ["syntax", /syntax/i], ["example", /code example/i],
  ["output", /expected output/i], ["mistakes", /common (beginner )?mistakes/i], ["exercises", /(practice )?exercises/i], ["summary", /summary/i]
];
const sectionCounts = Object.fromEntries(sectionRules.map(([name]) => [name, 0]));
const published = new Set(index.courses.filter((course) => course.published).map((course) => course.slug));
for (const entry of index.courses) {
  const dir = path.join(contentRoot, entry.slug); const coursePath = path.join(dir, "course.json"); const modulesPath = path.join(dir, "modules.json");
  if (!fs.existsSync(coursePath) || !fs.existsSync(modulesPath)) { errors.push(`${entry.slug}: missing course or module export`); continue; }
  const course = JSON.parse(fs.readFileSync(coursePath, "utf8")); addId("course", course.id, entry.slug); courses.push(course);
  const moduleFile = JSON.parse(fs.readFileSync(modulesPath, "utf8"));
  for (const module of moduleFile.modules ?? []) {
    addId("module", module.id, `${entry.slug}/module`); modules.push(module);
    if (module.course_id !== course.id) errors.push(`${entry.slug}/${module.id}: course_id does not match course`);
    for (const lessonMeta of module.lessons ?? []) {
      const lessonPath = path.join(dir, lessonMeta.content_file);
      if (!fs.existsSync(lessonPath)) { errors.push(`${entry.slug}/${lessonMeta.slug}: missing content file`); continue; }
      const lesson = JSON.parse(fs.readFileSync(lessonPath, "utf8")); addId("lesson", lesson.id, `${entry.slug}/${lessonMeta.slug}`); lessons.push(lesson);
      if (lesson.course_id !== course.id || lesson.module_id !== module.id || lesson.course_slug !== entry.slug) errors.push(`${entry.slug}/${lesson.slug}: relationship mismatch`);
      if (!lesson.content_en?.trim()) errors.push(`${entry.slug}/${lesson.slug}: empty English content`);
      if (!lesson.content_mm?.trim()) warnings.push(`${entry.slug}/${lesson.slug}: missing Myanmar content`);
      for (const [name, pattern] of sectionRules) if (pattern.test(lesson.content_en ?? "")) sectionCounts[name] += 1;
      for (const example of lesson.code_examples ?? []) { addId("example", example.id, `${entry.slug}/${lesson.slug}`); examples.push({ ...example, courseSlug: entry.slug, lessonSlug: lesson.slug }); }
      for (const exercise of lesson.exercises ?? []) { addId("exercise", exercise.id, `${entry.slug}/${lesson.slug}`); exercises.push({ ...exercise, courseSlug: entry.slug, lessonSlug: lesson.slug }); }
      if (lesson.quiz) { addId("quiz", lesson.quiz.id, `${entry.slug}/${lesson.slug}`); quizzes.push({ ...lesson.quiz, courseSlug: entry.slug, lessonSlug: lesson.slug }); for (const question of lesson.quiz.questions ?? []) { addId("question", question.id, `${entry.slug}/${lesson.slug}`); questions.push({ ...question, courseSlug: entry.slug, lessonSlug: lesson.slug }); if (!("correct_answer" in question || "answer" in question || "correctAnswer" in question)) quizQuestionsWithoutAnswerKeys += 1; } }
      for (const id of lesson.syntax_reference_ids ?? []) syntaxReferenceIds.add(id);
      for (const project of lesson.project_links ?? []) projects.push({ ...project, courseSlug: entry.slug, lessonSlug: lesson.slug });
    }
  }
}
const existingSlugs = new Set(courses.map((course) => course.slug));
const catalog = manifest.approvedCatalog.map((item) => ({ ...item, status: existingSlugs.has(item.slug) ? "present" : "missing" }));
if (quizQuestionsWithoutAnswerKeys) warnings.push(`Public export omits answer keys for ${quizQuestionsWithoutAnswerKeys} quiz questions; scoring remains review-only.`);
for (const item of catalog.filter((item) => item.status === "missing")) warnings.push(`approved catalog course missing: ${item.slug}`);
const byBatch = manifest.batches.map((batch) => ({ id: batch.id, total: batch.courses.length, present: batch.courses.filter((slug) => existingSlugs.has(slug)).length, missing: batch.courses.filter((slug) => !existingSlugs.has(slug)) }));
const result = { generatedAt: new Date().toISOString(), schemaVersion: manifest.schemaVersion, status: errors.length ? "failed" : warnings.length ? "warning" : "pass", originalInventory: { courses: courses.length, publishedCourses: published.size, modules: modules.length, lessons: lessons.length, examples: examples.length, exercises: exercises.length, quizzes: quizzes.length, quizQuestions: questions.length, syntaxReferenceIds: syntaxReferenceIds.size, projectLinks: projects.length, bilingualLessons: lessons.filter((lesson) => lesson.content_mm?.trim()).length }, sectionCounts, sectionCoverage: Object.fromEntries(sectionRules.map(([name]) => [name, { present: sectionCounts[name], missing: lessons.length - sectionCounts[name], ratio: lessons.length ? Number((sectionCounts[name] / lessons.length).toFixed(4)) : 0 }])), approvedCatalog: { total: catalog.length, present: catalog.filter((item) => item.status === "present").length, missing: catalog.filter((item) => item.status === "missing").length, items: catalog }, batches: byBatch, verification: { executed: 0, compiled: 0, typeChecked: 0, manuallyReviewed: examples.length, requiresExternalEnvironment: examples.filter((example) => !["html", "css", "javascript"].includes(example.language)).length, note: "manualReviewed is an inventory classification, not proof that every example was run" }, errors, warnings };
const outputPath = process.env.PHASE12_AUDIT_OUTPUT ? path.resolve(process.env.PHASE12_AUDIT_OUTPUT) : path.resolve(here, "../../docs/phase-12/phase12-audit.json");
fs.mkdirSync(path.dirname(outputPath), { recursive: true }); fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`); console.log(JSON.stringify({ status: result.status, errors: errors.length, warnings: warnings.length, courses: courses.length, modules: modules.length, lessons: lessons.length, examples: examples.length, exercises: exercises.length, quizzes: quizzes.length, questions: questions.length, approvedCatalog: `${catalog.filter((item) => item.status === "present").length}/${catalog.length}`, output: outputPath }, null, 2));
if (errors.length) process.exitCode = 1;
