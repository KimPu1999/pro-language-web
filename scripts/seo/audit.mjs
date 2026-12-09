import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const output = execFileSync(process.execPath, [fileURLToPath(new URL("./validate.mjs", import.meta.url))], { encoding: "utf8" });
const report = JSON.parse(output);
console.log(JSON.stringify({ ...report, audit: { duplicateContentRoutes: report.warnings.filter((item) => item.startsWith("Duplicate content route")).length, brokenStaticContentReferences: report.errors.filter((item) => item.startsWith("Missing")).length, metadataSource: "actual published course and lesson records" } }, null, 2));
if (report.errors.length) process.exitCode = 1;
