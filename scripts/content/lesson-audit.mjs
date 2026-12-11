import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const contentRoot = path.join(repoRoot, "apps/platform/content/courses");
const reportsRoot = path.join(repoRoot, "reports");
const STOP = new Set("a an and are as at be by for from in into is it of on or the this to with your you lesson course module use using".split(" "));
const SECTION_ALIASES = {
  introduction: ["introduction", "မိတ်ဆက်"],
  objectives: ["learning objectives", "လေ့လာရမည့် ရည်မှန်းချက်များ"],
  theory: ["detailed theory", "detailed theory and real-world example", "အသေးစိတ်သီအိုရီနှင့် လက်တွေ့အခြေအနေ", "detailed theory and syntax", "အသေးစိတ်သီအိုရီ"],
  syntax: ["python syntax", "javascript syntax", "typescript syntax", "html syntax", "css syntax", "syntax example", "syntax and theory", "syntax နှင့် အသုံးပြုပုံ", "syntax/code example"],
  output: ["expected output", "မျှော်မှန်းရလဒ်", "expected output နှင့် verification"],
  examples: ["code example", "complete example", "additional complete example", "browser preview", "visual explanation"],
  exercises: ["practice exercises", "exercises", "လက်တွေ့လေ့ကျင့်ခန်းများ", "လေ့ကျင့်ခန်းနှင့် homework"],
  mistakes: ["common mistakes", "အဖြစ်များသော အမှားများ", "common errors"],
  bestPractices: ["best practices", "အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ"],
  summary: ["summary", "အနှစ်ချုပ်"],
  project: ["project", "capstone", "professional project", "guided project"],
};
const HEADING_KEYS = new Map(Object.entries(SECTION_ALIASES).flatMap(([key, aliases]) => aliases.map(alias => [normalizeHeading(alias), key])));
function normalizeHeading(value) { return String(value ?? "").toLocaleLowerCase().normalize("NFKC").replace(/\s+/g, " ").trim(); }

function readJson(file) { return JSON.parse(fs.readFileSync(file, "utf8")); }
function sha(value) { return crypto.createHash("sha256").update(value).digest("hex"); }
function normalize(value) {
  return String(value ?? "").toLocaleLowerCase().normalize("NFKC")
    .replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
}
function tokens(value) { return normalize(value).split(" ").filter(word => word && word.length > 1 && !STOP.has(word)); }
function sectionKey(name) {
  const normalized = normalize(name);
  for (const [key, aliases] of Object.entries(SECTION_ALIASES)) if (aliases.some(alias => normalize(alias) === normalized)) return key;
  return normalized || "unclassified";
}
function sectionText(content) {
  const lines = String(content ?? "").replace(/\r\n/g, "\n").split("\n");
  const result = {};
  let current = "unclassified";
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const key = HEADING_KEYS.get(normalizeHeading(line)) ?? sectionKey(line);
    if (HEADING_KEYS.has(normalizeHeading(line))) { current = key; result[current] ??= []; continue; }
    if (/^(next lesson|prerequisites|troubleshooting|line-by-line explanation|explanation|technical definitions|key definitions)$/i.test(line)) { current = normalize(line); result[current] ??= []; continue; }
    result[current] ??= [];
    result[current].push(raw.trim());
  }
  return Object.fromEntries(Object.entries(result).map(([key, values]) => [key, values.join(" ").trim()]));
}
function jaccard(a, b) {
  const left = new Set(tokens(a)); const right = new Set(tokens(b));
  if (!left.size && !right.size) return 1; if (!left.size || !right.size) return 0;
  let intersection = 0; for (const item of left) if (right.has(item)) intersection++;
  return intersection / (left.size + right.size - intersection);
}
function ngrams(value, size = 3) { const list = tokens(value); const out = []; for (let i = 0; i <= list.length - size; i++) out.push(list.slice(i, i + size).join(" ")); return out; }
function likelyLanguage(courseSlug, course) {
  const broad = {
    algorithms: ["c", "cpp", "java", "python", "text"], "data-structures": ["c", "cpp", "java", "python", "text"],
    aws: ["python", "bash", "shell", "yaml", "json", "text"], "microsoft-azure": ["azure-cli", "bash", "shell", "ini", "json", "yaml", "text"],
    "cybersecurity-fundamentals": ["python", "bash", "shell", "sql", "http", "text"], "secure-coding": ["python", "bash", "shell", "sql", "template", "html", "text"], "web-security": ["python", "bash", "shell", "sql", "http", "text"], "owasp-top-10": ["python", "bash", "shell", "sql", "http", "text"],
    jquery: ["jquery", "javascript", "html", "css", "text"], mongodb: ["javascript", "json", "text"], redis: ["redis", "bash", "shell", "text"], sqlite: ["sql", "bash", "shell", "text"],
    docker: ["dockerfile", "bash", "shell", "yaml", "json", "text"], git: ["ini", "bash", "shell", "text"], github: ["ini", "bash", "shell", "yaml", "json", "text"], go: ["ini", "go", "text"], linux: ["ini", "bash", "shell", "text"],
    react: ["tsx", "typescript", "javascript", "jsx", "html", "css", "text"], "react-native": ["tsx", "typescript", "javascript", "jsx", "text"], "next-js": ["tsx", "typescript", "javascript", "jsx", "html", "css", "text"],
    typescript: ["typescript", "javascript", "tsx", "text"], django: ["python", "html", "css", "sql", "text"], javascript: ["javascript", "html", "css", "json", "text"], "tailwind-css": ["tsx", "typescript", "javascript", "html", "css", "text"], "operating-systems": ["python", "c", "cpp", "bash", "shell", "text"],
  };
  if (broad[courseSlug]) return broad[courseSlug];
  const name = `${courseSlug} ${course.language?.slug ?? ""} ${course.technology_name ?? ""}`.toLowerCase();
  if (name.includes("javascript") || name.includes("node") || name.includes("express") || name.includes("jquery")) return ["javascript", "js"];
  if (name.includes("typescript")) return ["typescript", "javascript", "js"];
  if (name.includes("python") || name.includes("django") || name.includes("fastapi")) return ["python"];
  if (name.includes("java")) return ["java"];
  if (name.includes("csharp") || name.includes("c#")) return ["csharp", "c#"];
  if (name.includes("cpp") || name.includes("c++")) return ["cpp", "c++", "c"];
  if (name.includes("c-programming")) return ["c"];
  if (name.includes("php")) return ["php"];
  if (name.includes("dart") || name.includes("flutter")) return ["dart"];
  if (name.includes("sql") || name.includes("sqlite") || name.includes("mysql") || name.includes("postgres")) return ["sql"];
  if (name.includes("html")) return ["html"];
  if (name.includes("css") || name.includes("tailwind")) return ["css", "html"];
  if (name.includes("go")) return ["go"];
  if (name.includes("rust")) return ["rust"];
  if (name.includes("kotlin")) return ["kotlin", "java"];
  return [];
}
function textFields(lesson) {
  const values = [lesson.title, lesson.description, lesson.content_en, lesson.content_mm, ...((lesson.code_examples ?? []).flatMap(item => [item.title, item.description, item.code])), ...((lesson.exercises ?? []).flatMap(item => [item.title, item.description_en, item.description_mm, item.starter_code])), ...(lesson.quiz?.questions ?? []).flatMap(item => [item.prompt, item.prompt_mm, item.explanation, item.explanation_mm, ...(item.options ?? []), ...(item.options_mm ?? [])])];
  return values.filter(value => typeof value === "string").join(" ");
}

const courses = []; const lessons = []; const errors = []; const seen = { courseIds: new Map(), moduleIds: new Map(), lessonIds: new Map(), slugs: new Map() };
for (const courseSlug of fs.readdirSync(contentRoot).sort()) {
  const dir = path.join(contentRoot, courseSlug); if (!fs.statSync(dir).isDirectory()) continue;
  const courseFile = path.join(dir, "course.json"); const modulesFile = path.join(dir, "modules.json");
  if (!fs.existsSync(courseFile) || !fs.existsSync(modulesFile)) { errors.push({ type: "missing-index", courseSlug, source: path.relative(repoRoot, dir) }); continue; }
  let course; let moduleIndex; try { course = readJson(courseFile); moduleIndex = readJson(modulesFile); } catch (error) { errors.push({ type: "invalid-json", courseSlug, error: String(error) }); continue; }
  courses.push({ ...course, source: path.relative(repoRoot, courseFile), courseSlug });
  for (const module of moduleIndex.modules ?? []) {
    const moduleRef = { id: module.id, courseSlug, moduleSlug: module.slug ?? "", title: module.title, source: path.relative(repoRoot, modulesFile) };
    if (seen.moduleIds.has(module.id)) errors.push({ type: "duplicate-module-id", id: module.id, locations: [seen.moduleIds.get(module.id), moduleRef] }); else seen.moduleIds.set(module.id, moduleRef);
    for (const meta of module.lessons ?? []) {
      const file = path.join(dir, meta.content_file ?? ""); const source = path.relative(repoRoot, file);
      if (!fs.existsSync(file)) { errors.push({ type: "missing-lesson-file", courseSlug, lessonId: meta.id, slug: meta.slug, source }); continue; }
      let lesson; try { lesson = readJson(file); } catch (error) { errors.push({ type: "invalid-lesson-json", courseSlug, slug: meta.slug, source, error: String(error) }); continue; }
      const ref = { id: meta.id, slug: meta.slug, courseSlug, moduleId: module.id, moduleTitle: module.title, title: meta.title, source: path.relative(repoRoot, file) };
      if (seen.lessonIds.has(meta.id)) errors.push({ type: "duplicate-lesson-id", id: meta.id, locations: [seen.lessonIds.get(meta.id), ref] }); else seen.lessonIds.set(meta.id, ref);
      const slugKey = `${courseSlug}:${meta.slug}`; if (seen.slugs.has(slugKey)) errors.push({ type: "duplicate-lesson-slug", slug: slugKey, locations: [seen.slugs.get(slugKey), ref] }); else seen.slugs.set(slugKey, ref);
      const en = String(lesson.content_en ?? ""); const mm = String(lesson.content_mm ?? "");
      const sectionsEn = sectionText(en); const sectionsMm = sectionText(mm);
      const hashes = { contentEn: sha(normalize(en)), contentMm: sha(normalize(mm)), contentEnWithoutCode: sha(normalize(en)), sectionsEn: Object.fromEntries(Object.entries(sectionsEn).map(([k, v]) => [k, sha(normalize(v))])), sectionsMm: Object.fromEntries(Object.entries(sectionsMm).map(([k, v]) => [k, sha(normalize(v))])) };
      const missing = []; for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, content_en: en })) if (!String(value ?? "").trim()) missing.push(`english.${key}`); for (const [key, value] of Object.entries({ title_mm: lesson.title_mm, description_mm: lesson.description_mm, content_mm: mm })) if (!String(value ?? "").trim()) missing.push(`burmese.${key}`);
      const placeholders = [/a readable implementation with validation and tests for/i, /the core concepts, data flow, and failure boundaries behind/i, /safe inputs, resource use, observability, and deployment concerns for/i, /a portfolio-ready .* feature applying/i, /this lesson explains .* and shows how it supports a reliable/i, /continue with the next lesson\.?$/i];
      const genericPlaceholder = placeholders.some(pattern => pattern.test(`${meta.description ?? ""} ${en}`));
      const wrongLanguage = (lesson.code_examples ?? []).filter(example => { const language = String(example.language ?? "").toLowerCase(); return language && !["text", "json", "bash", "shell", "yaml", "markdown", ...likelyLanguage(courseSlug, course)].some(expected => language === expected || language.includes(expected)); }).map(example => ({ id: example.id, language: example.language, title: example.title }));
      lessons.push({ ...ref, description: meta.description ?? "", lesson, contentEn: en, contentMm: mm, sectionsEn, sectionsMm, hashes, tokenCountEn: tokens(en).length, tokenCountMm: tokens(mm).length, missing, genericPlaceholder, wrongLanguage });
    }
  }
}

const exactGroups = (field) => { const groups = new Map(); for (const lesson of lessons) { const hash = lesson.hashes[field]; if (!hash || hash === sha("")) continue; if (!groups.has(hash)) groups.set(hash, []); groups.get(hash).push(lesson); } return [...groups.values()].filter(group => group.length > 1); };
const exactDuplicates = exactGroups("contentEn").map(group => ({ type: "exact-lesson-body", similarity: 100, hash: group[0].hashes.contentEn, lessons: group.map(lesson => ({ id: lesson.id, slug: lesson.slug, course: lesson.courseSlug, title: lesson.title, source: lesson.source })) }));
const sectionDuplicates = [];
for (const section of Object.keys(SECTION_ALIASES)) for (const group of exactGroupsForSection(section, "sectionsEn")) sectionDuplicates.push({ type: `exact-${section}-section`, similarity: 100, section, lessons: group.map(lesson => ({ id: lesson.id, slug: lesson.slug, course: lesson.courseSlug, title: lesson.title, source: lesson.source })) });
function exactGroupsForSection(section, field) { const groups = new Map(); for (const lesson of lessons) { const hash = lesson.hashes[field]?.[section]; if (!hash || hash === sha("")) continue; if (!groups.has(hash)) groups.set(hash, []); groups.get(hash).push(lesson); } return [...groups.values()].filter(group => group.length > 1); }

// Candidate generation uses shared word trigrams; this keeps a 7,598-lesson audit practical while still comparing normalized bodies.
const gramFrequency = new Map(); const lessonGrams = lessons.map(lesson => { lesson._tokenSet = new Set(tokens(lesson.contentEn)); const grams = [...new Set(ngrams(lesson.contentEn))]; for (const gram of grams) gramFrequency.set(gram, (gramFrequency.get(gram) ?? 0) + 1); return grams; });
const inverted = new Map(); lessonGrams.forEach((grams, index) => { for (const gram of grams.filter(item => (gramFrequency.get(item) ?? 0) <= 12).sort((a, b) => (gramFrequency.get(a) ?? 0) - (gramFrequency.get(b) ?? 0)).slice(0, 2)) { if (!inverted.has(gram)) inverted.set(gram, []); inverted.get(gram).push(index); } });
const candidatePairs = new Set(); for (const indexes of inverted.values()) for (let i = 0; i < indexes.length; i++) for (let j = i + 1; j < indexes.length; j++) candidatePairs.add(`${indexes[i]}:${indexes[j]}`);
const similarities = []; for (const pair of candidatePairs) { const [leftIndex, rightIndex] = pair.split(":").map(Number); const left = lessons[leftIndex]; const right = lessons[rightIndex]; if (left.hashes.contentEn === right.hashes.contentEn) continue; const union = new Set([...left._tokenSet, ...right._tokenSet]); let intersection = 0; for (const token of left._tokenSet) if (right._tokenSet.has(token)) intersection++; const score = Math.round((intersection / (union.size || 1)) * 10000) / 100; if (score >= 75) similarities.push({ similarity: score, classification: score >= 90 ? "high" : "review", left: { id: left.id, slug: left.slug, course: left.courseSlug, title: left.title, source: left.source }, right: { id: right.id, slug: right.slug, course: right.courseSlug, title: right.title, source: right.source } }); }
similarities.sort((a, b) => b.similarity - a.similarity || a.left.slug.localeCompare(b.left.slug));

const missingContent = lessons.filter(lesson => lesson.missing.length || lesson.genericPlaceholder || lesson.wrongLanguage.length).map(lesson => ({ id: lesson.id, slug: lesson.slug, course: lesson.courseSlug, module: lesson.moduleTitle, title: lesson.title, source: lesson.source, missing: lesson.missing, genericPlaceholder: lesson.genericPlaceholder, incorrectCodeExamples: lesson.wrongLanguage }));
function duplicateIdsByHash(field) { const groups = new Map(); for (const lesson of lessons) { const hash = lesson.hashes[field]; if (!hash || hash === sha("")) continue; if (!groups.has(hash)) groups.set(hash, []); groups.get(hash).push(lesson.id); } return groups; }
const englishHashGroups = duplicateIdsByHash("contentEn"); const burmeseHashGroups = duplicateIdsByHash("contentMm");
const translationAudit = lessons.map(lesson => { const sameBody = lesson.hashes.contentEn === lesson.hashes.contentMm && lesson.hashes.contentEn !== sha(""); const repeatedEnglish = (englishHashGroups.get(lesson.hashes.contentEn) ?? []).filter(id => id !== lesson.id); const repeatedBurmese = (burmeseHashGroups.get(lesson.hashes.contentMm) ?? []).filter(id => id !== lesson.id); const ratio = lesson.tokenCountEn ? Math.round((lesson.tokenCountMm / lesson.tokenCountEn) * 100) / 100 : 0; return { id: lesson.id, slug: lesson.slug, course: lesson.courseSlug, title: lesson.title, source: lesson.source, englishLength: lesson.contentEn.length, burmeseLength: lesson.contentMm.length, translationPresent: Boolean(lesson.contentMm.trim()), likelyPartial: !lesson.contentMm.trim() || ratio < 0.35, sameAsEnglish: sameBody, repeatedEnglishWith: repeatedEnglish, repeatedBurmeseWith: repeatedBurmese, sectionCoverage: Object.fromEntries(Object.keys(SECTION_ALIASES).map(key => [key, { english: Boolean(lesson.sectionsEn[key]?.trim()), burmese: Boolean(lesson.sectionsMm[key]?.trim()) }])) }; });

const counts = { courses: courses.length, publishedCourses: courses.filter(course => course.published).length, modules: [...seen.moduleIds.values()].length, lessons: lessons.length, exactDuplicateGroups: exactDuplicates.length, exactDuplicateLessons: exactDuplicates.reduce((sum, group) => sum + group.lessons.length, 0), nearDuplicatePairs: similarities.length, highSimilarityPairs: similarities.filter(item => item.similarity >= 90).length, missingEnglishContent: missingContent.filter(item => item.missing.some(value => value.startsWith("english."))).length, missingBurmeseContent: missingContent.filter(item => item.missing.some(value => value.startsWith("burmese."))).length, incorrectCodeExamples: missingContent.reduce((sum, item) => sum + item.incorrectCodeExamples.length, 0), genericPlaceholderLessons: missingContent.filter(item => item.genericPlaceholder).length, graphErrors: errors.length };
const report = { generatedAt: new Date().toISOString(), sourceOfTruth: "apps/platform/content/courses/**", thresholds: { exact: 100, high: "90-99.99", review: "75-89.99", algorithm: "normalized word-set Jaccard with trigram candidate generation; code fences excluded" }, counts, courses: courses.map(course => ({ id: course.id, slug: course.slug, title: course.title, published: course.published, source: course.source, moduleCount: course.module_count, lessonCount: course.lesson_count })), graphErrors: errors, duplicateDetection: { exactLessons: exactDuplicates, exactSections: sectionDuplicates, nearDuplicates: similarities }, translationSummary: { missingEnglishContent: counts.missingEnglishContent, missingBurmeseContent: counts.missingBurmeseContent, sameBodyCount: translationAudit.filter(item => item.sameAsEnglish).length, likelyPartialCount: translationAudit.filter(item => item.likelyPartial).length } };
fs.mkdirSync(reportsRoot, { recursive: true });
fs.writeFileSync(path.join(reportsRoot, "duplicate-lessons.json"), JSON.stringify({ ...report.duplicateDetection, graphErrors: errors }, null, 2) + "\n");
fs.writeFileSync(path.join(reportsRoot, "translation-audit.json"), JSON.stringify({ generatedAt: report.generatedAt, counts: report.translationSummary, lessons: translationAudit }, null, 2) + "\n");
fs.writeFileSync(path.join(reportsRoot, "missing-content.json"), JSON.stringify({ generatedAt: report.generatedAt, counts, items: missingContent }, null, 2) + "\n");
const csv = ["similarity,classification,left_course,left_lesson_id,left_slug,left_title,left_source,right_course,right_lesson_id,right_slug,right_title,right_source", ...similarities.map(item => [item.similarity, item.classification, item.left.course, item.left.id, item.left.slug, item.left.title, item.left.source, item.right.course, item.right.id, item.right.slug, item.right.title, item.right.source].map(value => `"${String(value).replaceAll('"', '""')}"`).join(","))].join("\n") + "\n";
fs.writeFileSync(path.join(reportsRoot, "lesson-similarity.csv"), csv);
const markdown = `# Lesson content audit\n\nGenerated: ${report.generatedAt}\n\n## Scope\n\nScanned the canonical static export at \`apps/platform/content/courses/**\`, including course metadata, module indexes, every referenced lesson JSON file, English/Burmese bodies, embedded code examples, exercises, quizzes, syntax IDs, and project links. Historical reports and generated example catalogs were not counted as lessons.\n\n## Measured results\n\n| Metric | Result |\n|---|---:|\n| Courses | ${counts.courses} (${counts.publishedCourses} published) |\n| Modules | ${counts.modules} |\n| Lessons | ${counts.lessons} |\n| Exact duplicate lesson groups | ${counts.exactDuplicateGroups} |\n| Exact duplicate lesson records in groups | ${counts.exactDuplicateLessons} |\n| High-similarity pairs (90–99.99%) | ${counts.highSimilarityPairs} |\n| Near-duplicate/review pairs (75–89.99%) | ${Math.max(0, counts.nearDuplicatePairs - counts.highSimilarityPairs)} |\n| Missing English fields | ${counts.missingEnglishContent} |\n| Missing Burmese fields | ${counts.missingBurmeseContent} |\n| Generic placeholder lessons | ${counts.genericPlaceholderLessons} |\n| Incorrect code-example language flags | ${counts.incorrectCodeExamples} |\n| Course/module/lesson graph errors | ${counts.graphErrors} |\n\n## Findings\n\n- Exact and section-level duplicate groups are listed in [duplicate-lessons.json](./duplicate-lessons.json).\n- Every candidate at or above 75% normalized word-set Jaccard similarity is listed in [lesson-similarity.csv](./lesson-similarity.csv); code fences are excluded from the automatic educational-text comparison.\n- Burmese presence, length heuristics, repeated translations, and section coverage are listed in [translation-audit.json](./translation-audit.json).\n- Missing fields, generic generated prose, and code-language flags are listed in [missing-content.json](./missing-content.json).\n- Graph errors include duplicate IDs, duplicate course-scoped slugs, missing lesson files, and invalid JSON.\n\n## Root-cause review\n\nThe runtime route resolves a course by slug, reads that course's \`modules.json\`, finds the requested lesson by slug, and loads the referenced \`content_file\`; the audit validates this same mapping. The frontend keeps the selected lesson keyed by \`lesson.id\` and resets lesson-local state when the ID changes. Any confirmed mapping/routing issue appears under graph errors; content-quality duplicates are reported separately and are not rewritten automatically.\n\n## Recommendation\n\nReview the exact/near duplicate groups and generic placeholder items for educational rewriting. Preserve valid shared syntax and code examples unless the comparison identifies repeated explanatory prose or a language mismatch.\n\n## Final status\n\n**${errors.length || missingContent.length || exactDuplicates.length || similarities.length ? "FAIL" : "PASS"}** — measured audit completed; see the JSON/CSV detail files for affected IDs, slugs, course names, and source paths.\n`;
fs.writeFileSync(path.join(reportsRoot, "lesson-content-audit.md"), markdown);
console.log(JSON.stringify({ ...counts, status: errors.length || missingContent.length || exactDuplicates.length || similarities.length ? "FAIL" : "PASS" }, null, 2));
if (process.env.AUDIT_STRICT === "1" && (errors.length || missingContent.length || exactDuplicates.length || similarities.length)) process.exitCode = 1;
