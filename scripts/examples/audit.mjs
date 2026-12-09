import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const reports = fileURLToPath(new URL("../../reports/examples/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const coverage = [];
const duplicateGroups = [];
const verification = { verified: 0, reviewed: 0, unverified: 0, failed: 0, conceptual: 0, browser: 0, external: 0, manual: 0 };
for (const course of catalog.courses.filter(item => item.published)) {
  const dir = path.join(root, course.slug, "examples");
  const lessonData = JSON.parse(fs.readFileSync(path.join(dir, "lesson-examples.json"), "utf8"));
  const courseExamples = JSON.parse(fs.readFileSync(path.join(dir, "course-examples.json"), "utf8"));
  const lessonCounts = {};
  for (const module of JSON.parse(fs.readFileSync(path.join(root, course.slug, "modules.json"), "utf8")).modules ?? []) for (const meta of module.lessons ?? []) {
    const lesson = JSON.parse(fs.readFileSync(path.join(root, course.slug, meta.content_file), "utf8"));
    lessonCounts[meta.id] = (lesson.code_examples?.length ?? 0) + (lessonData.lessons?.[meta.id]?.length ?? lessonData.lessons?.[meta.slug]?.length ?? 0);
  }
  coverage.push({ course_slug: course.slug, lesson_count: Object.keys(lessonCounts).length, lessons_at_least_5: Object.values(lessonCounts).filter(count => count >= 5).length, minimum_lesson_examples: Math.min(...Object.values(lessonCounts)), course_examples: courseExamples.length });
  const all = [...Object.values(lessonData.lessons ?? {}).flat(), ...courseExamples];
  const signatures = new Map();
  for (const example of all) {
    verification[example.verification_status] = (verification[example.verification_status] ?? 0) + 1;
    verification[example.execution_mode] = (verification[example.execution_mode] ?? 0) + 1;
    const signature = `${String(example.title?.en ?? "").toLowerCase().replace(/\W+/g, " ").trim()}|${String(example.description?.en ?? "").toLowerCase().replace(/\W+/g, " ").trim()}`;
    const previous = signatures.get(signature) ?? [];
    previous.push(example.id);
    signatures.set(signature, previous);
  }
  for (const [signature, ids] of signatures) if (ids.length > 1) duplicateGroups.push({ course_slug: course.slug, signature, ids });
}
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, "coverage.json"), `${JSON.stringify({ generated_at: new Date().toISOString(), coverage }, null, 2)}\n`);
fs.writeFileSync(path.join(reports, "duplicates.json"), `${JSON.stringify({ generated_at: new Date().toISOString(), duplicate_groups: duplicateGroups }, null, 2)}\n`);
fs.writeFileSync(path.join(reports, "verification.json"), `${JSON.stringify({ generated_at: new Date().toISOString(), note: "Generated records are not treated as executed unless their source record is explicitly reviewed by a human or runtime.", verification }, null, 2)}\n`);
console.log(JSON.stringify({ courses: coverage.length, lessons: coverage.reduce((sum, item) => sum + item.lesson_count, 0), lesson_sets_at_least_5: coverage.reduce((sum, item) => sum + item.lessons_at_least_5, 0), course_examples: coverage.reduce((sum, item) => sum + item.course_examples, 0), duplicate_groups: duplicateGroups.length, verification }, null, 2));
