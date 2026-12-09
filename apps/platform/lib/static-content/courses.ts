import { readStaticJson } from "./manifest";
import type { StaticCourse, StaticCourseIndex } from "./types";

let coursesCache: StaticCourse[] | undefined;

export function getAllCourses(): StaticCourse[] {
  coursesCache ??= readStaticJson<StaticCourseIndex>("courses/index.json").courses.filter((course) => course.published);
  return coursesCache;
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
export const getAllCourseSlugs = () => getAllCourses().map((course) => course.slug);
export const getCategories = () => [...new Set(getAllCourses().map((course) => course.category.slug).filter(Boolean))].sort();
export const getLanguages = () => [...new Set(getAllCourses().map((course) => course.language.slug).filter(Boolean))].sort();
export function getRelatedCourses(slug: string): StaticCourse[] {
  const course = getCourseBySlug(slug);
  return course ? getAllCourses().filter((item) => item.slug !== slug && item.category.slug === course.category.slug).slice(0, 3) : [];
}
