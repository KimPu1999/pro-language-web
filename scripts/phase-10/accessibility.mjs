import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), "../..");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const files = walk(path.join(root, "apps/platform")).filter((file) => /\.(tsx|css)$/.test(file));
const source = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
const checks = { focusStyles: /focus-visible|focus:ring/.test(source), skipLink: /Skip to content/.test(source), labelledInputs: /aria-label=|htmlFor=/.test(source), semanticDialogs: /role=\"dialog\"/.test(source), reducedMotion: /prefers-reduced-motion/.test(source) };
const missing = Object.entries(checks).filter(([, value]) => !value).map(([key]) => key);
console.log(JSON.stringify({ status: missing.length ? "PARTIAL" : "PASS", automated: checks, missing, note: "Static checks do not replace keyboard, screen-reader, contrast, or manual WCAG verification." }, null, 2));
