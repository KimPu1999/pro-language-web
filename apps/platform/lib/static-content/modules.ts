import { readStaticJson } from "./manifest";
import type { StaticModule } from "./types";
import { getAllCourseSlugs } from "./courses";

const modulesCache = new Map<string, StaticModule[]>();

export function getCourseModules(slug: string): StaticModule[] {
  const cached = modulesCache.get(slug);
  if (cached) return cached;
  const modules = readStaticJson<{ modules: StaticModule[] }>(`courses/${slug}/modules.json`).modules;
  const normalized = modules.map((module) => ({ ...module, lessons: [...module.lessons].sort((a, b) => a.order_index - b.order_index) })).sort((a, b) => a.order_index - b.order_index);
  modulesCache.set(slug, normalized);
  return normalized;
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
export function getLessonRouteById(lessonId: string) { for (const courseSlug of getAllCourseSlugs()) { const lesson = getLessonsForCourse(courseSlug).find((item) => item.id === lessonId); if (lesson) return { courseSlug, lessonSlug: lesson.slug }; } return undefined; }
export function getCourseLearningStructure(slug: string) { return { modules: getCourseModules(slug) }; }
