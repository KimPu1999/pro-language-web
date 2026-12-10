import catalog from "../../apps/platform/content/courses/index.json";
import type { Course, Language, Paginated } from "./types";

type CatalogCourse = (typeof catalog.courses)[number] & { title_mm?: string; description_mm?: string; short_description_mm?: string; outcomes?: string[]; outcomes_mm?: string[]; requirements?: string[]; requirements_mm?: string[] };

export function getStaticCourses(): Course[] {
  return (catalog.courses as CatalogCourse[])
    .filter((course) => course.published)
    .map((course) => ({
      id: course.id,
      title: course.title,
      title_mm: course.title_mm,
      display_title: course.display_title || undefined,
      slug: course.slug,
      description: course.short_description,
      description_mm: course.description_mm,
      short_description: course.short_description,
      short_description_mm: course.short_description_mm,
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
      language: { ...course.language, color: "" } satisfies Language,
      outcomes: course.outcomes ?? [],
      outcomes_mm: course.outcomes_mm ?? [],
      requirements: course.requirements ?? [],
      requirements_mm: course.requirements_mm ?? [],
      module_count: course.module_count,
      lesson_count: course.lesson_count,
    }));
}

export function getStaticCoursePage(searchParams: URLSearchParams): Paginated<Course> {
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();
  const language = (searchParams.get("language") ?? "").trim().toLowerCase();
  const difficulty = (searchParams.get("difficulty") ?? searchParams.get("level") ?? "").trim().toLowerCase();
  const category = (searchParams.get("category") ?? "").trim().toLowerCase();
  const sort = searchParams.get("sort") ?? "newest";
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("page_size") ?? 12) || 12));
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  let courses = getStaticCourses().filter((course) => {
    const haystack = `${course.title} ${course.description} ${course.technology_name ?? ""}`.toLowerCase();
    return (!search || haystack.includes(search))
      && (!language || course.language.slug === language)
      && (!difficulty || course.level === difficulty)
      && (!category || course.category.slug === category);
  });
  courses.sort((left, right) => {
    if (sort === "title_asc") return left.title.localeCompare(right.title);
    if (sort === "title_desc") return right.title.localeCompare(left.title);
    if (sort === "duration_asc") return left.duration_minutes - right.duration_minutes;
    if (sort === "duration_desc") return right.duration_minutes - left.duration_minutes;
    return left.title.localeCompare(right.title);
  });
  const total = courses.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return { items: courses.slice((page - 1) * pageSize, page * pageSize), page, page_size: pageSize, total, pages };
}

export function getStaticLanguages(): Language[] {
  return [...new Map(getStaticCourses().map((course) => [course.language.slug, course.language])).values()].sort((left, right) => left.name.localeCompare(right.name));
}

export function getStaticCategories() {
  return [...new Map(getStaticCourses().map((course) => [course.category.slug, course.category])).values()].sort((left, right) => left.name.localeCompare(right.name));
}
