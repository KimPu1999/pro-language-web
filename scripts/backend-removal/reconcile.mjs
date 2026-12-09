import fs from "node:fs";
import path from "node:path";

const [snapshotRoot, staticRoot, reportPath] = process.argv.slice(2);
if (!snapshotRoot || !staticRoot || !reportPath) {
  console.error("Usage: node reconcile.mjs <postgres-export> <static-content> <report>");
  process.exit(2);
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const walkJson = (directory) => fs.existsSync(directory)
  ? fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const file = path.join(directory, entry.name);
      return entry.isDirectory() ? walkJson(file) : file.endsWith(".json") ? [file] : [];
    })
  : [];
const sortValue = (value) => {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortValue(value[key])]));
  }
  return value;
};
const clean = (value) => {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => key !== "content_file")
      .map(([key, child]) => [key, clean(child)]));
  }
  return value;
};
const canonical = (value) => JSON.stringify(sortValue(clean(value)));
const records = () => new Map();
const add = (map, kind, value, source) => {
  const id = value?.id;
  if (!id) return;
  const key = `${kind}:${id}`;
  const payload = canonical(value);
  const previous = map.get(key);
  if (!previous) map.set(key, { kind, id, payload, source: [source] });
  else previous.source.push(source);
};
const collect = (root) => {
  const map = records();
  const indexFile = path.join(root, "courses", "index.json");
  if (fs.existsSync(indexFile)) for (const course of readJson(indexFile).courses ?? []) add(map, "course", course, "courses/index.json");
  for (const file of walkJson(path.join(root, "courses"))) {
    if (file.endsWith("/index.json")) continue;
    const value = readJson(file);
    if (file.endsWith("/modules.json")) {
      for (const module of value.modules ?? []) add(map, "module", module, path.relative(root, file));
    } else if (file.includes("/lessons/")) add(map, "lesson", value, path.relative(root, file));
  }
  for (const file of walkJson(path.join(root, "syntax-references"))) add(map, "syntax-reference", readJson(file), path.relative(root, file));
  for (const file of walkJson(path.join(root, "projects"))) add(map, "project", readJson(file), path.relative(root, file));
  return map;
};

const source = collect(snapshotRoot);
const target = collect(staticRoot);
const missing = [...source.keys()].filter((key) => !target.has(key));
const unexpected = [...target.keys()].filter((key) => !source.has(key));
const differences = [...source.keys()]
  .filter((key) => target.has(key) && source.get(key).payload !== target.get(key).payload)
  .map((key) => ({ key, source: source.get(key).source, target: target.get(key).source }));
const duplicatePayloads = [...target.values()]
  .filter((record) => record.source.length > 1)
  .filter((record) => new Set(record.source.map(() => record.payload)).size > 1)
  .map(({ kind, id, source: sources }) => ({ kind, id, sources }));
const countByKind = (map) => [...map.values()].reduce((counts, record) => {
  counts[record.kind] = (counts[record.kind] ?? 0) + 1;
  return counts;
}, {});
const report = {
  status: missing.length || unexpected.length || differences.length || duplicatePayloads.length ? "FAIL" : "PASS",
  source: { root: snapshotRoot, records: source.size, counts: countByKind(source) },
  target: { root: staticRoot, records: target.size, counts: countByKind(target) },
  missing,
  unexpected,
  differences,
  duplicatePayloads,
  comparison: "Stable IDs; all exported fields compared after ignoring only generated content_file paths. Nested examples, exercises, quizzes, questions, project milestones/resources, and translations are included in lesson/project payloads."
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, source: report.source.counts, target: report.target.counts, missing: missing.length, unexpected: unexpected.length, differences: differences.length }));
process.exit(report.status === "PASS" ? 0 : 1);
