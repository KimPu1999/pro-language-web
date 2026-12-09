import { readStaticJson } from "./manifest";
import type { StaticLesson } from "./types";

export function getLessonBySlug(courseSlug: string, lessonSlug: string): StaticLesson {
  return readStaticJson<StaticLesson>(`courses/${courseSlug}/lessons/${lessonSlug}.json`);
}
