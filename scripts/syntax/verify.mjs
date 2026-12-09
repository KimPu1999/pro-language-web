import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const report = fileURLToPath(new URL("../../reports/syntax/coverage.json", import.meta.url));
if (!fs.existsSync(report)) { console.error("Missing reports/syntax/coverage.json. Run syntax:audit first."); process.exit(1); }
const result = JSON.parse(fs.readFileSync(report, "utf8"));
const failures = (result.coverage ?? []).filter(item => item.examples_per_reference.length !== 1 || item.examples_per_reference[0] !== 5);
console.log(JSON.stringify({ courses: result.courses, references: result.references, examples: result.examples, failures: failures.length, policy: result.policy }, null, 2));
if (failures.length) process.exitCode = 1;
