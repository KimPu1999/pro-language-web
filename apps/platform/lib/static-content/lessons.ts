import { readStaticJson } from "./manifest";
import type { StaticLesson } from "./types";
import { getCourseModules } from "./modules";

export function getLessonBySlug(courseSlug: string, lessonSlug: string): StaticLesson | undefined {
  const lesson = getCourseModules(courseSlug).flatMap((module) => module.lessons).find((item) => item.slug === lessonSlug);
  return lesson ? readStaticJson<StaticLesson>(`courses/${courseSlug}/${lesson.content_file}`) : undefined;
}
export function getLessonCodeExamples(courseSlug: string, lessonSlug: string) { return getLessonBySlug(courseSlug, lessonSlug)?.code_examples ?? []; }
export function getLessonMedia(courseSlug: string, lessonSlug: string) { return getLessonBySlug(courseSlug, lessonSlug)?.public_media ?? []; }
export function getLessonSyntaxReferences(courseSlug: string, lessonSlug: string) { return getLessonBySlug(courseSlug, lessonSlug)?.syntax_reference_ids ?? []; }
