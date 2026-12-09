import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const reports = fileURLToPath(new URL("../../reports/syntax/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const coverage = [];
const verification = { verified: 0, reviewed: 0, unverified: 0, failed: 0 };
const execution = { browser: 0, external: 0, manual: 0, conceptual: 0 };
for (const course of catalog.courses.filter(item => item.published)) {
  const index = JSON.parse(fs.readFileSync(path.join(root, course.slug, "syntax", "index.json"), "utf8"));
  const linked = index.items.filter(item => (item.source_lesson_ids?.length ?? 0) > 0).length;
  for (const item of index.items) {
    const record = JSON.parse(fs.readFileSync(path.join(root, course.slug, item.content_file), "utf8"));
    for (const example of record.examples) { verification[example.verification_status] = (verification[example.verification_status] ?? 0) + 1; execution[example.execution_mode] = (execution[example.execution_mode] ?? 0) + 1; }
  }
  coverage.push({ course_slug: course.slug, reference_count: index.items.length, references_with_legacy_lesson_links: linked, examples_per_reference: [...new Set(index.items.map(item => item.example_count))] });
}
const summary = { generated_at: new Date().toISOString(), source: "published curriculum inventory and course-specific static syntax files", policy: "Unverified records are not presented as executed or runtime-verified.", courses: coverage.length, references: coverage.reduce((n, item) => n + item.reference_count, 0), examples: coverage.reduce((n, item) => n + item.reference_count * 5, 0), verification, execution };
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, "coverage.json"), `${JSON.stringify({ ...summary, coverage }, null, 2)}\n`);
fs.writeFileSync(path.join(reports, "verification.json"), `${JSON.stringify({ generated_at: summary.generated_at, policy: summary.policy, verification, execution }, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
