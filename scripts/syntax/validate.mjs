import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const errors = [];
const allowedLevels = new Set(["beginner", "intermediate", "advanced", "professional"]);
const allowedModes = new Set(["browser", "external", "manual", "conceptual"]);
let courses = 0, references = 0, examples = 0, legacyLinks = 0;
for (const course of catalog.courses.filter(item => item.published)) {
  courses++;
  const indexFile = path.join(root, course.slug, "syntax", "index.json");
  if (!fs.existsSync(indexFile)) { errors.push(`${course.slug}: missing syntax/index.json`); continue; }
  const index = JSON.parse(fs.readFileSync(indexFile, "utf8"));
  const ids = new Set();
  for (const item of index.items ?? []) {
    references++;
    if (ids.has(item.id)) errors.push(`${course.slug}: duplicate reference id ${item.id}`); ids.add(item.id);
    if (item.example_count !== 5) errors.push(`${course.slug}/${item.slug}: expected 5 examples, found ${item.example_count}`);
    const file = path.join(root, course.slug, item.content_file);
    if (!fs.existsSync(file)) { errors.push(`${course.slug}/${item.slug}: missing ${item.content_file}`); continue; }
    const record = JSON.parse(fs.readFileSync(file, "utf8"));
    if (record.course_slug !== course.slug || record.id !== item.id) errors.push(`${course.slug}/${item.slug}: index/detail identity mismatch`);
    if (!record.title || !record.description || !record.syntax_format) errors.push(`${course.slug}/${item.slug}: missing required reference prose`);
    if (!Array.isArray(record.examples) || record.examples.length !== 5) errors.push(`${course.slug}/${item.slug}: expected 5 example records`);
    const exampleIds = new Set();
    for (const example of record.examples ?? []) {
      examples++;
      if (exampleIds.has(example.id)) errors.push(`${course.slug}/${item.slug}: duplicate example id ${example.id}`); exampleIds.add(example.id);
      if (!allowedLevels.has(example.difficulty)) errors.push(`${course.slug}/${item.slug}/${example.id}: invalid difficulty`);
      if (!allowedModes.has(example.execution_mode)) errors.push(`${course.slug}/${item.slug}/${example.id}: invalid execution mode`);
      for (const field of ["title", "code", "description", "setup", "expected_output", "expected_behavior", "explanation", "verification_steps", "practice_task"]) if (!String(example[field] ?? "").trim()) errors.push(`${course.slug}/${item.slug}/${example.id}: empty ${field}`);
      if (example.verification_status !== "unverified") errors.push(`${course.slug}/${item.slug}/${example.id}: generated example must remain unverified`);
    }
    legacyLinks += record.source_lesson_ids?.length ?? 0;
  }
}
const summary = { courses, references, examples, legacy_links: legacyLinks, errors: errors.length, valid: errors.length === 0 };
console.log(JSON.stringify(summary, null, 2));
if (errors.length) { console.error(errors.slice(0, 40).join("\n")); process.exitCode = 1; }
