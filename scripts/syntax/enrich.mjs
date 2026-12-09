import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { metadataForFamily } from "./reference-metadata.mjs";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const familyBySlug = { html: "html", css: "css", bootstrap: "css", "tailwind-css": "css", javascript: "javascript", typescript: "typescript", python: "python", java: "java", "advanced-java": "java", c: "c", "c-programming": "c", "cpp-programming": "cpp", csharp: "csharp", go: "go", rust: "rust", dart: "dart", kotlin: "kotlin", php: "php", sql: "sql", mysql: "sql", postgresql: "sql", sqlite: "sql", mongodb: "mongodb", redis: "redis", linux: "shell", git: "git", github: "git", docker: "devops", "ci-cd": "devops", aws: "cloud", "microsoft-azure": "cloud", algorithms: "algorithms", "data-analysis": "data", "machine-learning": "data", "python-for-ai": "data", "data-structures": "algorithms", "operating-systems": "systems", react: "framework", "react-native": "framework", "next-js": "framework", "spring-boot": "framework", flutter: "framework", django: "framework", fastapi: "framework", "express-js": "framework", jquery: "javascript", "cybersecurity-fundamentals": "security", "owasp-top-10": "security", "secure-coding": "security", "web-security": "security" };
const words = value => String(value ?? "").toLowerCase().split(/[^a-z0-9+#.-]+/).filter(word => word.length > 1);
let updated = 0;
for (const course of catalog.courses.filter(item => item.published)) {
  const family = familyBySlug[course.slug] ?? "framework";
  const metadata = metadataForFamily(family);
  const indexPath = path.join(root, course.slug, "syntax/index.json");
  if (!fs.existsSync(indexPath)) continue;
  const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const records = [];
  for (const item of index.items ?? []) {
    const file = path.join(root, course.slug, item.content_file);
    const record = JSON.parse(fs.readFileSync(file, "utf8"));
    const aliases = [...new Set([record.title, ...(record.title.match(/\b[A-Za-z][A-Za-z0-9+#.-]*\b/g) ?? [])])];
    const keywords = [...new Set(words(`${record.title} ${record.category} ${record.reference_type}`))];
    const enriched = { ...record, ...metadata, aliases, keywords, related_reference_ids: [] };
    records.push(enriched);
  }
  records.forEach((record, index) => { record.related_reference_ids = [records[index - 1]?.id, records[index + 1]?.id].filter(Boolean); });
  for (const record of records) {
    const entry = index.items.find(item => item.id === record.id);
    fs.writeFileSync(path.join(root, course.slug, entry.content_file), `${JSON.stringify(record, null, 2)}\n`);
    Object.assign(entry, metadata, { aliases: record.aliases, keywords: record.keywords, related_reference_ids: record.related_reference_ids });
    updated += 1;
  }
  fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);
}
console.log(JSON.stringify({ courses: catalog.courses.filter(item => item.published).length, references_updated: updated }, null, 2));
