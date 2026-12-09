import { algorithmDefinitions } from "@/lib/learning/algorithms";
import { getAllCourses } from "./courses";
import { getLessonBySlug } from "./lessons";
import { getCourseModules } from "./modules";
import { getAllProjects } from "./projects";
import type { StaticSearchEntry } from "./types";

const excerpt = (value: string | null | undefined, limit = 240) => (value ?? "").replace(/\s+/g, " ").trim().slice(0, limit);

/** Summary-only index: full lesson bodies remain lazy static content. */
export function getSearchIndex(): StaticSearchEntry[] {
  const courses = getAllCourses();
  const entries: StaticSearchEntry[] = courses.map((course) => ({ id: `course:${course.id}`, type: "course", title: course.title, titleMm: course.display_title || undefined, excerpt: excerpt(course.short_description || course.description), href: `/courses/${course.slug}`, courseSlug: course.slug, difficulty: course.level, offline: true }));
  for (const course of courses) {
    for (const module of getCourseModules(course.slug)) {
      entries.push({ id: `module:${module.id}`, type: "module", title: module.title, titleMm: module.title_mm || undefined, excerpt: excerpt(module.description), href: `/courses/${course.slug}#curriculum`, courseSlug: course.slug, difficulty: course.level, offline: true });
      for (const lessonMeta of module.lessons) {
        const lesson = getLessonBySlug(course.slug, lessonMeta.slug);
        if (!lesson) continue;
        const lessonHref = `/courses/${course.slug}/learn/${lesson.slug}`;
        entries.push({ id: `lesson:${lesson.id}`, type: "lesson", title: lesson.title, excerpt: excerpt(lesson.description || lesson.content_en), href: lessonHref, courseSlug: course.slug, difficulty: course.level, offline: true });
        for (const example of lesson.code_examples) entries.push({ id: `example:${example.id}`, type: "code-example", title: example.title, excerpt: excerpt(`${example.description} ${example.code}`, 220), href: lessonHref, courseSlug: course.slug, difficulty: course.level, offline: true });
        for (const exercise of lesson.exercises) entries.push({ id: `exercise:${exercise.id}`, type: "exercise", title: exercise.title, excerpt: excerpt(exercise.description_en), href: `/exercises/${course.slug}/${exercise.slug}`, courseSlug: course.slug, difficulty: exercise.difficulty, offline: true });
        if (lesson.quiz) entries.push({ id: `quiz:${lesson.quiz.id}`, type: "quiz", title: lesson.quiz.title, excerpt: excerpt(lesson.quiz.questions.map((question) => question.prompt).join(" ")), href: `/quizzes/${course.slug}-${lesson.quiz.id}`, courseSlug: course.slug, difficulty: course.level, offline: true });
      }
    }
  }
  for (const project of getAllProjects()) entries.push({ id: `project:${project.id}`, type: "project", title: project.title, excerpt: excerpt(project.description), href: `/projects/${project.slug}`, courseSlug: project.courseSlug, difficulty: project.difficulty, offline: true });
  for (const algorithm of algorithmDefinitions) entries.push({ id: `algorithm:${algorithm.slug}`, type: "algorithm", title: algorithm.title, excerpt: `${algorithm.description} ${algorithm.complexity}`, href: `/visualizers/${algorithm.category}/${algorithm.slug}`, difficulty: "intermediate", offline: true });
  return entries;
}
