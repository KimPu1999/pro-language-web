import fs from "node:fs";
import path from "node:path";

const platformRoot = path.resolve(process.cwd());
const contentRoot = path.join(platformRoot, "content");
const reportRoot = path.resolve(platformRoot, "../../reports/phase-09");
const sourceRoot = path.resolve(platformRoot, "../..");
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));
const walk = directory => fs.existsSync(directory) ? fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]) : [];

const index = readJson(path.join(contentRoot, "courses/index.json"));
const inventory = index.courses.filter(course => course.published).map(course => {
  const modules = readJson(path.join(contentRoot, `courses/${course.slug}/modules.json`)).modules;
  const lessons = modules.flatMap(module => module.lessons);
  const records = lessons.map(lesson => readJson(path.join(contentRoot, `courses/${course.slug}/${lesson.content_file}`)));
  return { courseId: course.id, title: course.title, slug: course.slug, moduleCount: modules.length, lessonCount: lessons.length, syntaxReferenceCount: records.reduce((sum, lesson) => sum + (lesson.syntax_reference_ids?.length ?? 0), 0), codeExampleCount: records.reduce((sum, lesson) => sum + (lesson.code_examples?.length ?? 0), 0), exerciseCount: records.reduce((sum, lesson) => sum + (lesson.exercises?.length ?? 0), 0), quizCount: records.filter(lesson => lesson.quiz).length, quizQuestionCount: records.reduce((sum, lesson) => sum + (lesson.quiz?.questions?.length ?? 0), 0), projectCount: lessons.filter(lesson => /project|capstone|assessment/i.test(`${lesson.title} ${lesson.slug}`)).length, translationCoverage: lessons.length ? records.filter(lesson => lesson.translation?.myanmar_available).length / lessons.length : 0, mediaAssetCount: records.reduce((sum, lesson) => sum + (lesson.public_media?.length ?? 0), 0), publicationStatus: "published" };
});
const platformFiles = walk(path.join(platformRoot, "app")).concat(walk(path.join(platformRoot, "components")), walk(path.join(platformRoot, "lib"))).filter(file => /\.(ts|tsx|mjs)$/.test(file));
const runtimeReferences = platformFiles.flatMap(file => { const text = fs.readFileSync(file, "utf8"); const matches = text.match(/API_INTERNAL_URL|NEXT_PUBLIC_API_URL|NEXT_PUBLIC_BACKEND_URL|localhost:8000|127\.0\.0\.1:8000|\/api\//g) ?? []; return matches.length ? [{ file: path.relative(sourceRoot, file), references: [...new Set(matches)] }] : []; });
const backendFiles = walk(path.join(sourceRoot, "backend")).filter(file => !file.includes("/.venv/") && !file.includes("/__pycache__/"));
const adminApiFiles = walk(path.join(sourceRoot, "apps/admin")).filter(file => /\.(ts|tsx|mjs)$/.test(file)).filter(file => /fetch\(|\/api\//.test(fs.readFileSync(file, "utf8")));
const counts = { totalCourses: inventory.length, totalModules: inventory.reduce((sum, item) => sum + item.moduleCount, 0), totalLessons: inventory.reduce((sum, item) => sum + item.lessonCount, 0), totalSyntaxReferences: inventory.reduce((sum, item) => sum + item.syntaxReferenceCount, 0), totalCodeExamples: inventory.reduce((sum, item) => sum + item.codeExampleCount, 0), totalExercises: inventory.reduce((sum, item) => sum + item.exerciseCount, 0), totalQuizzes: inventory.reduce((sum, item) => sum + item.quizCount, 0), totalQuizQuestions: inventory.reduce((sum, item) => sum + item.quizQuestionCount, 0), totalProjects: inventory.reduce((sum, item) => sum + item.projectCount, 0), totalMediaAssets: inventory.reduce((sum, item) => sum + item.mediaAssetCount, 0) };
const featureAudit = [
  { phase: "01", feature: "Frontend architecture", status: "PASS", evidence: "apps/platform builds independently with Next.js." },
  { phase: "02–03", feature: "Static course/module/lesson content", status: "PASS", evidence: `${counts.totalCourses} courses, ${counts.totalModules} modules, ${counts.totalLessons} lessons; content validation has no errors.` },
  { phase: "04–05", feature: "Frontend learning interactions", status: "PARTIAL", evidence: "Local learning repositories and published exercises/quizzes exist; supported runtimes and E2E coverage are not fully verified." },
  { phase: "06", feature: "Local Admin Studio", status: "PARTIAL", evidence: "IndexedDB/LocalStorage draft, revision, validation, and backup libraries exist; complete CRUD/button audit is not yet proven." },
  { phase: "07", feature: "Offline/PWA", status: "PASS", evidence: "Offline generation and validation pass for all published courses." },
  { phase: "08", feature: "Production/SEO readiness", status: "PASS", evidence: "SEO validation has zero errors; build succeeds with known duplicate-route and workspace-root warnings." },
  { phase: "09", feature: "Backend removal gate", status: "NO-GO", evidence: `backend/ remains (${backendFiles.length} archived source/config files); apps/admin still has ${adminApiFiles.length} API-coupled files; no independent database dump was verified.` },
];
const dependencyAudit = { platformRuntime: runtimeReferences, backendSourcePresent: true, backendFileCount: backendFiles.length, legacyAdminApiFileCount: adminApiFiles.length, classification: "Platform public core no longer has a backend rewrite or fetch client. The remaining /api/ match is a robots exclusion rule; apps/admin is retained legacy authoring material pending migration." };
const releaseReadiness = { backendRemoval: "NO-GO", frontendProductionReadiness: "NO-GO", deployment: "NOT DEPLOYED", blockers: ["PostgreSQL archival/content reconciliation and restore verification are not complete; backend source backup integrity is verified.", "Full Admin Studio control and browser recovery tests are not complete.", "No production deployment or browser network verification was performed in this phase."], evidence: { typecheck: "pass", contentValidation: "pass", offlineValidation: "pass", seoValidation: "pass_with_6_warnings", productionBuild: "pass_with_workspace_root_warning" } };
fs.mkdirSync(reportRoot, { recursive: true });
fs.writeFileSync(path.join(reportRoot, "content-inventory.json"), JSON.stringify({ generatedAt: new Date().toISOString(), counts, courses: inventory }, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "feature-audit.json"), JSON.stringify({ generatedAt: new Date().toISOString(), items: featureAudit }, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "dependency-audit.json"), JSON.stringify({ generatedAt: new Date().toISOString(), ...dependencyAudit }, null, 2) + "\n");
fs.writeFileSync(path.join(reportRoot, "release-readiness.json"), JSON.stringify({ generatedAt: new Date().toISOString(), ...releaseReadiness }, null, 2) + "\n");
console.log(JSON.stringify({ counts, featureAudit, dependencyAudit, releaseReadiness }, null, 2));
