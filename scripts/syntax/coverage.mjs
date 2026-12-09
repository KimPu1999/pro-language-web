import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const reportDir = fileURLToPath(new URL("../../reports/syntax/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const requiredFields = ["title", "description", "syntax_format", "when_to_use", "important_notes", "common_mistakes", "best_practices", "practice_exercises"];
const courses = [];
for (const course of catalog.courses.filter(item => item.published)) {
  const index = JSON.parse(fs.readFileSync(path.join(root, course.slug, "syntax/index.json"), "utf8"));
  let complete = 0; let fiveExamples = 0; let verified = 0; let translated = 0;
  for (const item of index.items ?? []) {
    const record = JSON.parse(fs.readFileSync(path.join(root, course.slug, item.content_file), "utf8"));
    const examples = record.examples ?? [];
    const fieldsComplete = requiredFields.every(field => String(record[field] ?? "").trim());
    const exampleComplete = examples.length >= 5 && examples.every(example => ["title", "description", "expected_output", "expected_behavior", "explanation", "verification_steps", "practice_task"].every(field => String(example[field] ?? "").trim()));
    if (fieldsComplete && exampleComplete) complete += 1;
    if (examples.length >= 5) fiveExamples += 1;
    verified += examples.filter(example => ["verified", "reviewed"].includes(example.verification_status)).length;
    translated += examples.filter(example => example.title?.my && example.explanation?.some(part => part.my)).length;
  }
  courses.push({ course_slug: course.slug, references: index.items.length, complete_references: complete, five_example_references: fiveExamples, verified_examples: verified, translated_examples: translated });
}
const totals = courses.reduce((sum, item) => ({ references: sum.references + item.references, complete_references: sum.complete_references + item.complete_references, five_example_references: sum.five_example_references + item.five_example_references, verified_examples: sum.verified_examples + item.verified_examples, translated_examples: sum.translated_examples + item.translated_examples }), { references: 0, complete_references: 0, five_example_references: 0, verified_examples: 0, translated_examples: 0 });
const result = { generated_at: new Date().toISOString(), policy: "Coverage separates authored completeness from runtime verification and translation coverage; no missing evidence is promoted to complete.", courses, totals };
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, "coverage-detail.json"), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
