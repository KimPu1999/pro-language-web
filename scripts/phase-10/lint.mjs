import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), "../..");
const sourceDirs = ["apps/platform/app", "apps/platform/components", "apps/platform/lib"];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const files = sourceDirs.flatMap((dir) => walk(path.join(root, dir))).filter((file) => /\.(ts|tsx|mjs)$/.test(file));
const violations = [];
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  if (!file.endsWith("/app/robots.ts") && /API_INTERNAL_URL|NEXT_PUBLIC_API_URL|NEXT_PUBLIC_BACKEND_URL|localhost:8000|127\.0\.0\.1:8000|\/api\/v1/.test(source)) violations.push(`${path.relative(root, file)}: legacy backend reference`);
  if (/TODO\s*:\s*(FIX|BUG)/i.test(source)) violations.push(`${path.relative(root, file)}: unresolved TODO marker`);
}
const result = { status: violations.length ? "FAIL" : "PASS", files: files.length, violations };
console.log(JSON.stringify(result, null, 2));
if (violations.length) process.exitCode = 1;
