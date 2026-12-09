import { readStaticJson } from "./manifest";
import type { StaticCourse, StaticCourseIndex } from "./types";

export function getAllCourses(): StaticCourse[] {
  return readStaticJson<StaticCourseIndex>("courses/index.json").courses;
}
export function getCourseBySlug(slug: string): StaticCourse | undefined {
  return getAllCourses().find((course) => course.slug === slug);
}
export function getCourseCategories(): string[] {
  return [...new Set(getAllCourses().map((course) => course.category.slug).filter((slug): slug is string => Boolean(slug)))].sort();
}
export function getProgrammingLanguages(): string[] {
  return [...new Set(getAllCourses().map((course) => course.language.slug).filter((slug): slug is string => Boolean(slug)))].sort();
}
