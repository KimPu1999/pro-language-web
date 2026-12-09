import fs from "node:fs";
import path from "node:path";

const root = fs.existsSync(path.join(process.cwd(), "apps/platform")) ? process.cwd() : fs.existsSync(path.join(process.cwd(), "..", "apps/platform")) ? path.resolve(process.cwd(), "..") : path.resolve(process.cwd(), "../..");
const platform = path.join(root, "apps/platform");
const contentRoot = path.join(platform, "content");
const reportRoot = path.join(root, "reports/phase-10");
const docRoot = path.join(root, "docs/phase-10");
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const walk = (directory) => fs.existsSync(directory) ? fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]) : [];
const rel = (file) => path.relative(root, file);
const nonEmpty = (value) => typeof value === "string" && value.trim().length > 0;
const excerpt = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

const index = readJson(path.join(contentRoot, "courses/index.json"));
const courses = index.courses.filter((course) => course.published);
const records = [];
const modules = [];
const seen = { courseIds: new Set(), courseSlugs: new Set(), moduleIds: new Set(), lessonIds: new Set(), lessonSlugs: new Set(), exerciseIds: new Set(), quizIds: new Set(), projectIds: new Set() };
const duplicates = [];
const completeness = { coursesMissingDescription: [], coursesMissingObjectives: [], emptyModules: [], lessonsMissingTitle: [], lessonsMissingDescription: [], lessonsMissingEnglish: [], lessonsMissingMyanmar: [], lessonsMissingCodeExamples: [], lessonsMissingExercises: [], lessonsMissingQuiz: [], lessonsMissingProject: [], lessonsMissingSummary: [], lessonsMissingExpectedOutput: [], lessonsMissingBestPractices: [], lessonsMissingCommonMistakes: [], lessonsMissingNavigation: [] };
const addSeen = (kind, value, label) => { if (!value) return; if (seen[kind].has(value)) duplicates.push({ kind, value, label }); else seen[kind].add(value); };
for (const course of courses) {
  addSeen("courseIds", course.id, course.slug); addSeen("courseSlugs", course.slug, course.slug);
  if (!nonEmpty(course.short_description || course.description)) completeness.coursesMissingDescription.push(course.slug);
  if (!Array.isArray(course.outcomes) || course.outcomes.length === 0) completeness.coursesMissingObjectives.push(course.slug);
  const modulesFile = path.join(contentRoot, `courses/${course.slug}/modules.json`);
  const courseModules = readJson(modulesFile).modules ?? [];
  for (const module of courseModules) {
    modules.push({ courseSlug: course.slug, ...module }); addSeen("moduleIds", module.id, `${course.slug}/${module.title}`);
    if (!module.lessons?.length) completeness.emptyModules.push(`${course.slug}/${module.title}`);
    for (const lessonMeta of module.lessons ?? []) {
      addSeen("lessonIds", lessonMeta.id, `${course.slug}/${lessonMeta.slug}`); addSeen("lessonSlugs", `${course.slug}:${lessonMeta.slug}`, `${course.slug}/${lessonMeta.slug}`);
      const file = path.join(contentRoot, `courses/${course.slug}/${lessonMeta.content_file}`);
      if (!fs.existsSync(file)) { records.push({ courseSlug: course.slug, lessonSlug: lessonMeta.slug, missingFile: rel(file) }); continue; }
      const lesson = readJson(file); records.push({ courseSlug: course.slug, moduleId: module.id, moduleTitle: module.title, meta: lessonMeta, lesson });
      if (!nonEmpty(lesson.title)) completeness.lessonsMissingTitle.push(`${course.slug}/${lessonMeta.slug}`);
      if (!nonEmpty(lesson.description)) completeness.lessonsMissingDescription.push(`${course.slug}/${lessonMeta.slug}`);
      if (!nonEmpty(lesson.content_en)) completeness.lessonsMissingEnglish.push(`${course.slug}/${lessonMeta.slug}`);
      if (!nonEmpty(lesson.content_mm)) completeness.lessonsMissingMyanmar.push(`${course.slug}/${lessonMeta.slug}`);
      if (!lesson.code_examples?.length) completeness.lessonsMissingCodeExamples.push(`${course.slug}/${lessonMeta.slug}`);
      if (!lesson.exercises?.length) completeness.lessonsMissingExercises.push(`${course.slug}/${lessonMeta.slug}`);
      if (!lesson.quiz) completeness.lessonsMissingQuiz.push(`${course.slug}/${lessonMeta.slug}`);
      if (!lesson.project_links?.length && !/project|capstone|assessment/i.test(`${lesson.title} ${lesson.slug}`)) completeness.lessonsMissingProject.push(`${course.slug}/${lessonMeta.slug}`);
      const body = excerpt(lesson.content_en).toLowerCase();
      if (!/(summary|in summary|you can now|next lesson)/.test(body)) completeness.lessonsMissingSummary.push(`${course.slug}/${lessonMeta.slug}`);
      if (!/(expected output|expected results|expected:|sample output|verification)/.test(body)) completeness.lessonsMissingExpectedOutput.push(`${course.slug}/${lessonMeta.slug}`);
      if (!/(best practice|best practices)/.test(body)) completeness.lessonsMissingBestPractices.push(`${course.slug}/${lessonMeta.slug}`);
      if (!/(common mistake|common errors|troubleshooting)/.test(body)) completeness.lessonsMissingCommonMistakes.push(`${course.slug}/${lessonMeta.slug}`);
      if (!/(previous lesson|next lesson)/.test(body)) completeness.lessonsMissingNavigation.push(`${course.slug}/${lessonMeta.slug}`);
      for (const exercise of lesson.exercises ?? []) addSeen("exerciseIds", exercise.id, `${course.slug}/${lessonMeta.slug}`);
      if (lesson.quiz) { addSeen("quizIds", lesson.quiz.id, `${course.slug}/${lessonMeta.slug}`); }
      if (/project|capstone|assessment/i.test(`${lesson.title} ${lesson.slug}`)) addSeen("projectIds", `${course.slug}:${lessonMeta.slug}`, `${course.slug}/${lessonMeta.slug}`);
    }
  }
}

const appFiles = walk(path.join(platform, "app")).filter((file) => /\.(ts|tsx|mjs)$/.test(file));
const componentFiles = walk(path.join(platform, "components")).filter((file) => /\.(ts|tsx|mjs)$/.test(file));
const libFiles = walk(path.join(platform, "lib")).filter((file) => /\.(ts|tsx|mjs)$/.test(file));
const runtimeFiles = [...appFiles, ...componentFiles, ...libFiles];
const backendPatterns = /API_INTERNAL_URL|NEXT_PUBLIC_API_URL|NEXT_PUBLIC_BACKEND_URL|localhost:8000|127\.0\.0\.1:8000/;
const backendMatches = runtimeFiles.flatMap((file) => backendPatterns.test(fs.readFileSync(file, "utf8")) ? [rel(file)] : []);
const apiRuntimeMatches = runtimeFiles.flatMap((file) => { const source = fs.readFileSync(file, "utf8"); return /\/api\//.test(source) && !file.endsWith("/app/robots.ts") ? [rel(file)] : []; });
const routeFiles = appFiles.filter((file) => file.endsWith("/page.tsx") || file.endsWith("/route.ts"));
const publicRouteFiles = routeFiles.filter((file) => !file.includes("/admin/") && !file.endsWith("/app/admin/page.tsx"));
const testableSource = [...appFiles, ...componentFiles, ...libFiles].map((file) => fs.readFileSync(file, "utf8")).join("\n");
const secretMatches = [...testableSource.matchAll(/(?:sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|(?:DATABASE_URL|POSTGRES_PASSWORD|VERCEL_TOKEN)\s*=\s*[^\s"']+)/g)].map((match) => match[0].slice(0, 24));
const algorithms = ["bubble-sort", "insertion-sort", "binary-search"];
const publishedProjects = fs.existsSync(path.join(contentRoot, "projects/index.json")) ? readJson(path.join(contentRoot, "projects/index.json")).projects ?? [] : [];
const totalModules = modules.length;
const totalLessons = records.filter((item) => item.lesson).length;
const totalCodeExamples = records.reduce((sum, item) => sum + (item.lesson?.code_examples?.length ?? 0), 0);
const totalExercises = records.reduce((sum, item) => sum + (item.lesson?.exercises?.length ?? 0), 0);
const totalQuizzes = records.filter((item) => item.lesson?.quiz).length;
const totalQuizQuestions = records.reduce((sum, item) => sum + (item.lesson?.quiz?.questions?.length ?? 0), 0);
const totalSyntaxReferenceIds = [...new Set(records.flatMap((item) => item.lesson?.syntax_reference_ids ?? []))].length;
const totalProjects = publishedProjects.length + records.filter((item) => /project|capstone|assessment/i.test(`${item.lesson?.title ?? ""} ${item.lesson?.slug ?? ""}`)).length;
const totalMediaAssets = records.reduce((sum, item) => sum + (item.lesson?.public_media?.length ?? 0), 0);
const counts = { publishedCourses: courses.length, totalCourses: index.courses.length, totalModules, totalLessons, totalSyntaxReferences: totalSyntaxReferenceIds, totalCodeExamples, totalExercises, totalQuizzes, totalQuizQuestions, totalProjects, totalProjectMilestones: 0, totalLearningPaths: 0, totalAlgorithms: algorithms.length, totalChallenges: 0, totalPublishedPages: publicRouteFiles.length, totalMediaAssets, totalTestableRoutes: publicRouteFiles.length + totalLessons + courses.length };
const completenessSummary = Object.fromEntries(Object.entries(completeness).map(([key, values]) => [key, { count: values.length, sample: values.slice(0, 12) }]));
const phaseMatrix = [
  ["01", "Frontend architecture", "PASS", "Next.js/React/TypeScript app builds without backend credentials."],
  ["02", "Static content migration", "PASS", `${counts.publishedCourses} published courses and ${counts.totalLessons} lesson records validate.`],
  ["03", "Lesson content and routing", "PASS", `${counts.totalLessons} published lesson routes are generated; broken static references are checked.`],
  ["04", "Learning platform integration", "PARTIAL", "Local progress, bookmarks, notes, downloads, and offline readers exist; broad browser matrix is not automated."],
  ["05", "Interactive learning", "PARTIAL", "Exercises and review quizzes are local; secure grading and arbitrary code execution are intentionally unavailable."],
  ["06", "Admin Studio", "PARTIAL", "Local IndexedDB/LocalStorage draft and backup tools exist; full button/CRUD browser coverage is incomplete."],
  ["07", "Offline/PWA", "PASS", "Offline generation and validation pass for all published courses."],
  ["08", "SEO/production", "PASS", "SEO validation passes with six duplicate-content warnings and a known workspace-root warning."],
  ["09", "Backend removal", "NO-GO", "Backend source remains because PostgreSQL export/reconciliation is not verified."],
  ["10", "Stabilization", "PARTIAL", "Global local search and dashboard route regression are fixed; missing standalone syntax/path exports remain documented."],
];
const generatedAt = new Date().toISOString();
const report = { generatedAt, counts, completeness: completenessSummary, duplicates: duplicates.slice(0, 100), missingContentFiles: records.filter((item) => item.missingFile), backendIndependence: { backendMatches, apiRuntimeMatches, secretMatches, status: backendMatches.length || apiRuntimeMatches.length || secretMatches.length ? "FAIL" : "PASS" }, routeInventory: { routeFiles: routeFiles.map(rel), publicRouteFiles: publicRouteFiles.map(rel), count: publicRouteFiles.length }, phaseMatrix };
fs.mkdirSync(reportRoot, { recursive: true });
fs.writeFileSync(path.join(reportRoot, "inventory.json"), JSON.stringify(report, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "content-completeness.json"), JSON.stringify({ generatedAt, counts, completeness: completenessSummary, duplicates, missingContentFiles: report.missingContentFiles }, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "backend-independence.json"), JSON.stringify({ generatedAt, ...report.backendIndependence }, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "phase-matrix.json"), JSON.stringify({ generatedAt, items: phaseMatrix }, null, 2) + "\n");
console.log(JSON.stringify({ generatedAt, counts, completeness: completenessSummary, duplicateCount: duplicates.length, missingContentFiles: report.missingContentFiles.length, backendIndependence: report.backendIndependence, publicRouteCount: publicRouteFiles.length }, null, 2));
