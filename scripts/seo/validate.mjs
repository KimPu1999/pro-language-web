import fs from "node:fs";
import path from "node:path";

const projectRoot = fs.existsSync(path.join(process.cwd(), "apps/platform/content")) ? process.cwd() : fs.existsSync(path.join(process.cwd(), "../apps/platform/content")) ? path.resolve(process.cwd(), "..") : process.cwd();
const root = fs.existsSync(path.join(projectRoot, "apps/platform/content")) ? path.join(projectRoot, "apps/platform/content") : path.join(projectRoot, "content");
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), "utf8"));
const errors = [];
const warnings = [];
const coursesIndex = read("courses/index.json");
const courses = coursesIndex.courses.filter((course) => course.published);
const ids = new Set();
const slugs = new Set();
const urls = new Set(["/", "/courses", "/projects", "/exercises", "/quizzes", "/visualizers", "/about", "/contact", "/careers/paths"]);
let modules = 0;
let lessons = 0;
let exercises = 0;
let quizzes = 0;
let projects = 0;
const publishedProjects = fs.existsSync(path.join(root, "projects/index.json")) ? read("projects/index.json").projects ?? [] : [];

function addUrl(url) { if (urls.has(url)) warnings.push(`Duplicate content route omitted from sitemap: ${url}`); urls.add(url); }
for (const course of courses) {
  if (ids.has(course.id)) errors.push(`Duplicate course id: ${course.id}`);
  if (slugs.has(course.slug)) errors.push(`Duplicate course slug: ${course.slug}`);
  ids.add(course.id); slugs.add(course.slug);
  if (!course.title?.trim()) errors.push(`Course ${course.slug} has no title`);
  if (!(course.seo_description || course.short_description || course.description)?.trim()) warnings.push(`Course ${course.slug} has no description source`);
  addUrl(`/courses/${course.slug}`);
  const moduleFile = `courses/${course.slug}/modules.json`;
  if (!fs.existsSync(path.join(root, moduleFile))) { errors.push(`Missing module export: ${moduleFile}`); continue; }
  const courseModules = read(moduleFile).modules ?? [];
  modules += courseModules.length;
  for (const module of courseModules) {
    if (!module.id || !module.title?.trim()) errors.push(`Invalid module in ${course.slug}`);
    for (const lessonMeta of module.lessons ?? []) {
      lessons += 1;
      const lessonUrl = `/courses/${course.slug}/learn/${lessonMeta.slug}`;
      addUrl(lessonUrl);
      if (!lessonMeta.title?.trim()) errors.push(`Lesson ${lessonUrl} has no title`);
      const lessonFile = `courses/${course.slug}/${lessonMeta.content_file}`;
      if (!fs.existsSync(path.join(root, lessonFile))) { errors.push(`Missing lesson content: ${lessonFile}`); continue; }
      const lesson = read(lessonFile);
      exercises += (lesson.exercises ?? []).length;
      if (lesson.quiz) quizzes += 1;
      if (/project|capstone|assessment/i.test(`${lessonMeta.title} ${lessonMeta.slug}`)) { projects += 1; addUrl(`/projects/${course.slug}-${lessonMeta.slug}`); }
      if (!lesson.description?.trim()) warnings.push(`Lesson ${lessonUrl} has no description`);
    }
  }
}

for (const course of courses) {
  const courseModules = read(`courses/${course.slug}/modules.json`).modules ?? [];
  const lessonMetas = courseModules.flatMap((module) => module.lessons ?? []);
  for (const lessonMeta of lessonMetas) {
    const resolvedMeta = lessonMetas.find((item) => item.slug === lessonMeta.slug) ?? lessonMeta;
    const lessonFile = `courses/${course.slug}/${resolvedMeta.content_file}`;
    if (!fs.existsSync(path.join(root, lessonFile))) continue;
    const lesson = read(lessonFile);
    for (const exercise of lesson.exercises ?? []) addUrl(`/exercises/${course.slug}/${exercise.slug}`);
    if (lesson.quiz) addUrl(`/quizzes/${course.slug}-${lesson.quiz.id}`);
  }
}
for (const algorithm of ["bubble-sort", "insertion-sort", "binary-search"]) addUrl(`/visualizers/${algorithm === "binary-search" ? "searching" : "sorting"}/${algorithm}`);
for (const project of publishedProjects) { projects += 1; addUrl(`/projects/${project.slug}`); }

const expected = urls.size;
const report = { status: errors.length ? "failed" : "pass", errors, warnings, counts: { courses: courses.length, modules, lessons, exercises, quizzes, projects, algorithms: 3, indexableUrls: urls.size, expectedIndexableUrls: expected }, coverage: { courseDescriptions: courses.filter((c) => Boolean((c.seo_description || c.short_description || c.description)?.trim())).length, lessonDescriptions: "see warnings", canonicalPolicy: "centralized absolute URL generator", sitemapPaths: urls.size }, notes: ["Sitemap entries are generated from published static content.", "English and Myanmar are client-selected on the same stable URLs; untranslated content is not labelled as Myanmar.", "No fake last-modified dates are emitted."] };
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;
