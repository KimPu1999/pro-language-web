import { readStaticJson } from "./manifest";
import type { StaticModule } from "./types";

export function getCourseModules(slug: string): StaticModule[] {
  return readStaticJson<{ modules: StaticModule[] }>(`courses/${slug}/modules.json`).modules.sort((a, b) => a.order_index - b.order_index);
}
export function getLessonsForCourse(slug: string) {
  return getCourseModules(slug).flatMap((module) => module.lessons).sort((a, b) => a.order_index - b.order_index);
}
export function getPublishedLessonSlugs(slug: string): string[] {
  return getLessonsForCourse(slug).map((lesson) => lesson.slug);
}
