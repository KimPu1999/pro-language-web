import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const reportDir = fileURLToPath(new URL("../../reports/syntax/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const published = catalog.courses.filter(item => item.published);
const inventory = published.map(course => {
  const file = path.join(root, course.slug, "syntax", "index.json");
  const index = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { items: [] };
  const items = index.items ?? [];
  const categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort();
  const types = [...new Set(items.map(item => item.reference_type).filter(Boolean))].sort();
  return {
    course_slug: course.slug,
    technology: course.technology_name || course.language.name,
    declared_version: course.version ?? course.language.version ?? null,
    published_reference_count: items.length,
    categories,
    reference_types: types,
    symbols: items.filter(item => !/^[A-Za-z]/.test(String(item.title ?? "").trim())).length,
    entries_with_five_examples: items.filter(item => item.example_count >= 5).length,
    scope_status: "published-record-inventory",
  };
});
const result = {
  generated_at: new Date().toISOString(),
  source: "apps/platform/content/courses/index.json and each published course syntax/index.json",
  policy: "Inventory reports the installed published records; it does not claim unlimited third-party ecosystem coverage.",
  courses: inventory,
  totals: {
    courses: inventory.length,
    references: inventory.reduce((sum, item) => sum + item.published_reference_count, 0),
    entries_with_five_examples: inventory.reduce((sum, item) => sum + item.entries_with_five_examples, 0),
  },
};
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, "inventory.json"), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
