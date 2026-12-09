import fs from "node:fs";
import path from "node:path";
import { getAllCourses } from "@/lib/static-content/courses";
import { getCourseModules } from "@/lib/static-content/modules";
import { getLessonBySlug } from "@/lib/static-content/lessons";
import { getAllExercises } from "@/lib/static-content/exercises";
import { getAllQuizzes } from "@/lib/static-content/quizzes";
import { getAllProjects } from "@/lib/static-content/projects";

export type CoverageCourse = {
  slug: string;
  title: string;
  category: string;
  level: string;
  modules: number;
  lessons: number;
  examples: number;
  exercises: number;
  quizzes: number;
  bilingualLessons: number;
  sectionCoverage: number;
  status: "complete" | "partial";
};

export type CurriculumCoverage = {
  generatedAt: string;
  approvedCourses: number;
  presentCourses: number;
  missingCourses: string[];
  totals: { courses: number; modules: number; lessons: number; examples: number; exercises: number; quizzes: number; quizQuestions: number; projects: number; syntaxReferenceIds: number };
  courses: CoverageCourse[];
  sectionCoverage: Record<string, { present: number; total: number; ratio: number }>;
};

const sectionRules: Array<[string, RegExp]> = [
  ["introduction", /(^|\n)introduction\b/i],
  ["objectives", /learning objectives/i],
  ["prerequisites", /prerequisites/i],
  ["theory", /(detailed theory|complete theory|theory and real-world)/i],
  ["syntax", /syntax/i],
  ["example", /code example/i],
  ["output", /expected output/i],
  ["mistakes", /common (beginner )?mistakes/i],
  ["exercises", /(practice )?exercises/i],
  ["summary", /summary/i],
];

function readManifest() {
  const file = path.resolve(process.cwd(), "../../scripts/content/phase-12-manifest.json");
  return JSON.parse(fs.readFileSync(file, "utf8")) as { approvedCatalog: Array<{ slug: string }> };
}

export function getCurriculumCoverage(): CurriculumCoverage {
  const courses = getAllCourses();
  const sectionCounts = Object.fromEntries(sectionRules.map(([name]) => [name, 0])) as Record<string, number>;
  const courseRows = courses.map((course) => {
    const modules = getCourseModules(course.slug);
    let lessonCount = 0;
    let examples = 0;
    let exercises = 0;
    let quizzes = 0;
    let bilingualLessons = 0;
    let sectionHits = 0;
    const syntaxIds = new Set<string>();
    for (const module of modules) {
      for (const lessonMeta of module.lessons) {
        const lesson = getLessonBySlug(course.slug, lessonMeta.slug);
        if (!lesson) continue;
        lessonCount += 1;
        examples += lesson.code_examples.length;
        exercises += lesson.exercises.length;
        quizzes += lesson.quiz ? 1 : 0;
        bilingualLessons += lesson.content_mm?.trim() ? 1 : 0;
        for (const id of lesson.syntax_reference_ids) syntaxIds.add(id);
        for (const [name, rule] of sectionRules) {
          if (rule.test(lesson.content_en)) {
            sectionCounts[name] += 1;
            sectionHits += 1;
          }
        }
      }
    }
    const sectionCoverage = lessonCount ? sectionHits / (lessonCount * sectionRules.length) : 0;
    return { slug: course.slug, title: course.title, category: course.category.name ?? "Uncategorised", level: course.level, modules: modules.length, lessons: lessonCount, examples, exercises, quizzes, bilingualLessons, sectionCoverage: Number(sectionCoverage.toFixed(3)), status: sectionCoverage >= 0.8 && bilingualLessons === lessonCount ? "complete" : "partial" } satisfies CoverageCourse;
  });
  const manifest = readManifest();
  const present = new Set(courses.map((course) => course.slug));
  const allQuizzes = getAllQuizzes();
  const allExercises = getAllExercises();
  const lessonTotal = courseRows.reduce((sum, course) => sum + course.lessons, 0);
  const syntaxIds = new Set<string>();
  for (const course of courses) for (const module of getCourseModules(course.slug)) for (const lessonMeta of module.lessons) for (const id of getLessonBySlug(course.slug, lessonMeta.slug)?.syntax_reference_ids ?? []) syntaxIds.add(id);
  return {
    generatedAt: new Date().toISOString(),
    approvedCourses: manifest.approvedCatalog.length,
    presentCourses: courses.length,
    missingCourses: manifest.approvedCatalog.filter((course) => !present.has(course.slug)).map((course) => course.slug),
    totals: { courses: courses.length, modules: courseRows.reduce((sum, course) => sum + course.modules, 0), lessons: lessonTotal, examples: courseRows.reduce((sum, course) => sum + course.examples, 0), exercises: allExercises.length, quizzes: allQuizzes.length, quizQuestions: allQuizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0), projects: getAllProjects().length, syntaxReferenceIds: syntaxIds.size },
    courses: courseRows,
    sectionCoverage: Object.fromEntries(sectionRules.map(([name]) => [name, { present: sectionCounts[name], total: lessonTotal, ratio: lessonTotal ? Number((sectionCounts[name] / lessonTotal).toFixed(3)) : 0 }])),
  };
}
