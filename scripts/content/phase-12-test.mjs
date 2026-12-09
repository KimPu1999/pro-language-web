import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const auditScript = path.join(here, "phase-12-audit.mjs");
execFileSync(process.execPath, [auditScript], { stdio: "ignore" });
const reportPath = path.join(root, "docs/phase-12/phase12-audit.json");
const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const checks = [
  ["audit has no structural errors", report.errors.length === 0],
  ["course count is non-zero", report.originalInventory.courses > 0],
  ["module count is non-zero", report.originalInventory.modules > 0],
  ["lesson count is non-zero", report.originalInventory.lessons > 0],
  ["all lessons have Myanmar content", report.originalInventory.bilingualLessons === report.originalInventory.lessons],
  ["approved catalog is explicitly measured", report.approvedCatalog.total > 0],
  ["IDs and relationships passed", report.errors.length === 0],
];
const failures = checks.filter(([, passed]) => !passed).map(([label]) => label);
console.log(JSON.stringify({ status: failures.length ? "FAIL" : "PASS", checks: checks.map(([label, passed]) => ({ label, passed })), warnings: report.warnings.length, reportPath }, null, 2));
if (failures.length) process.exitCode = 1;
