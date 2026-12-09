import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url))); const manifestPath = path.join(root, "apps/platform/public/offline/manifest.json");
if (!fs.existsSync(manifestPath)) { console.error("Missing offline manifest. Run npm run content:generate-offline first."); process.exit(1); }
const value = JSON.parse(fs.readFileSync(manifestPath, "utf8")); const errors = [];
if (value.schemaVersion !== 1 || !Array.isArray(value.courses)) errors.push("invalid manifest envelope");
const slugs = new Set(); for (const course of value.courses ?? []) { if (slugs.has(course.courseSlug)) errors.push(`duplicate course slug: ${course.courseSlug}`); slugs.add(course.courseSlug); if (!course.courseId || !course.contentVersion || !course.packageUrl || course.totalBytes <= 0) errors.push(`incomplete offline manifest: ${course.courseSlug}`); }
console.log(JSON.stringify({ courses: value.courses?.length ?? 0, errors }, null, 2)); if (errors.length) process.exit(1);
