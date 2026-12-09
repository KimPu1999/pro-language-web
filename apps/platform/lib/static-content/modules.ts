import { readStaticJson } from "./manifest";
import type { StaticModule } from "./types";
import { getAllCourseSlugs } from "./courses";

export function getCourseModules(slug: string): StaticModule[] {
  const modules = readStaticJson<{ modules: StaticModule[] }>(`courses/${slug}/modules.json`).modules;
  return modules.map((module) => ({ ...module, lessons: [...module.lessons].sort((a, b) => a.order_index - b.order_index) })).sort((a, b) => a.order_index - b.order_index);
}
export function getLessonsForCourse(slug: string) {
  return getCourseModules(slug).flatMap((module) => module.lessons).sort((a, b) => a.order_index - b.order_index);
}
export function getPublishedLessonSlugs(slug: string): string[] {
  return getLessonsForCourse(slug).map((lesson) => lesson.slug);
}
export function getAllPublishedLessonRoutes() {
  return getAllCourseSlugs().flatMap((slug) => getPublishedLessonSlugs(slug).map((lessonSlug) => ({ slug, lessonSlug })));
}
export function getPreviousLesson(courseSlug: string, lessonSlug: string) { const lessons = getLessonsForCourse(courseSlug); const index = lessons.findIndex((lesson) => lesson.slug === lessonSlug); return index > 0 ? lessons[index - 1] : undefined; }
export function getNextLesson(courseSlug: string, lessonSlug: string) { const lessons = getLessonsForCourse(courseSlug); const index = lessons.findIndex((lesson) => lesson.slug === lessonSlug); return index >= 0 ? lessons[index + 1] : undefined; }
export function getCourseLearningStructure(slug: string) { return { modules: getCourseModules(slug) }; }
