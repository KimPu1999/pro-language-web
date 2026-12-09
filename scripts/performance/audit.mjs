import fs from "node:fs";
import path from "node:path";
const root = path.resolve(".");
const publicRoot = path.join(root, "public");
const contentRoot = path.join(root, "content");
function bytes(dir) { let total = 0; let files = 0; if (!fs.existsSync(dir)) return { bytes: 0, files: 0 }; for (const name of fs.readdirSync(dir)) { const file = path.join(dir, name); const stat = fs.statSync(file); if (stat.isDirectory()) { const nested = bytes(file); total += nested.bytes; files += nested.files; } else { total += stat.size; files++; } } return { bytes: total, files }; }
const publicStats = bytes(publicRoot); const contentStats = bytes(contentRoot); const result = { generatedAt: new Date().toISOString(), conditions: "Static repository audit; no Lighthouse or field data is inferred.", publicAssets: publicStats, staticContent: contentStats, nextBuildDirectory: fs.existsSync(path.join(root, ".next")), notes: ["LCP, INP, CLS, FCP, and TBT require a browser performance run.", "Content package sizes are source-file estimates; downloaded package response size is measured at runtime."] };
console.log(JSON.stringify(result, null, 2));
