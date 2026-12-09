import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const output = execFileSync(process.execPath, [fileURLToPath(new URL("./validate.mjs", import.meta.url))], { encoding: "utf8" });
const report = JSON.parse(output);
console.log(JSON.stringify({ ...report, status: report.errors.length ? "failed" : "pass", note: "Audit covers the static course/module/lesson export; it does not invent absent standalone records." }, null, 2));
if (report.errors.length) process.exitCode = 1;
