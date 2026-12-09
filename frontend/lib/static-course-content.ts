import fs from "node:fs";
import path from "node:path";
import catalog from "../../apps/platform/content/courses/index.json";
import type { CourseDetail, CourseLearning, Lesson, Module } from "./types";

const contentRoot = path.resolve(process.cwd(), "../apps/platform/content/courses");
type CatalogCourse = (typeof catalog.courses)[number];
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function courseRecord(slug: string): CatalogCourse | null {
  return (catalog.courses as CatalogCourse[]).find(course => course.published && course.slug === slug) ?? null;
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function toLesson(record: Record<string, any>): Lesson {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    content_en: record.content_en ?? "",
    content_mm: record.content_mm ?? null,
    order_index: record.order_index ?? 1,
    duration_minutes: record.duration_minutes ?? 30,
    translation_status: record.translation?.myanmar_available ? "available" : "missing",
    translation_available: Boolean(record.translation?.myanmar_available),
    code_examples: (record.code_examples ?? []).map((example: Record<string, any>) => ({
      id: example.id,
      title: example.title,
      language: example.language,
      code: example.code,
      filename: example.filename ?? null,
      description: example.description ?? "",
    })),
  };
}

function baseCourse(course: CatalogCourse) {
  return {
    id: course.id,
    title: course.title,
    display_title: course.display_title || undefined,
    slug: course.slug,
    description: course.short_description,
    short_description: course.short_description,
    card_short_description: course.short_description,
    technology_name: course.technology_name || course.language.name,
    card_logo_url: course.card_logo_url,
    card_cover_url: course.card_cover_url,
    card_image_alt: course.card_image_alt,
    show_rating: false,
    rating_average: null,
    rating_count: 0,
    level: course.level,
    status: "published",
    category: course.category,
    duration_minutes: course.duration_minutes,
    language: { ...course.language, color: "" },
    outcomes: [],
    requirements: [],
    module_count: course.module_count,
    lesson_count: course.lesson_count,
  };
}

export function getStaticCourseDetail(slug: string): CourseDetail | null {
  const course = courseRecord(slug);
  if (!course) return null;
  const courseDir = path.join(contentRoot, slug);
  const source = readJson<{ modules: Array<Record<string, any>> }>(path.join(courseDir, "modules.json"));
  const modules: Module[] = source.modules.map(module => ({
    id: module.id,
    slug: module.slug ?? slugify(module.title),
    title: module.title,
    order_index: module.order_index,
    description: module.description ?? "",
    learning_objectives: module.learning_objectives ?? "",
    lessons: (module.lessons ?? []).map((meta: Record<string, any>) => toLesson(readJson<Record<string, any>>(path.join(courseDir, meta.content_file)))),
  }));
  return { ...baseCourse(course), modules };
}

export function getStaticCourseLearning(slug: string): CourseLearning | null {
  const detail = getStaticCourseDetail(slug);
  if (!detail) return null;
  return {
    ...detail,
    modules: detail.modules.map(module => ({
      id: module.id,
      slug: module.slug,
      title: module.title,
      order_index: module.order_index,
      description: module.description,
      learning_objectives: module.learning_objectives,
      lessons: module.lessons.map(lesson => ({ id: lesson.id, title: lesson.title, slug: lesson.slug, order_index: lesson.order_index, duration_minutes: lesson.duration_minutes ?? 30 })),
    })),
  };
}

export function getStaticLesson(courseSlug: string, lessonSlug: string): { course: CourseLearning; lesson: Lesson } | null {
  const detail = getStaticCourseDetail(courseSlug);
  if (!detail) return null;
  const lesson = detail.modules.flatMap(module => module.lessons).find(item => item.slug === lessonSlug);
  if (!lesson) return null;
  const course = getStaticCourseLearning(courseSlug);
  return course ? { course, lesson } : null;
}
