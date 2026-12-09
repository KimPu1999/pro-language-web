"use client";

import { useEffect, useMemo, useState } from "react";
import type { Course } from "@/lib/types";
import { useCourseViewPreferences } from "./use-course-view-preferences";
import type { CourseSort } from "./use-course-view-preferences";

export function getCourseLevels(courses: Course[]) {
  const order = ["beginner", "intermediate", "advanced", "professional"];
  const available = [...new Set(courses.map((course) => course.level).filter(Boolean))];
  return available.sort((left, right) => {
    const leftIndex = order.indexOf(left);
    const rightIndex = order.indexOf(right);
    if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
    if (leftIndex === -1) return 1;
    if (rightIndex === -1) return -1;
    return leftIndex - rightIndex;
  });
}

function courseName(course: Course) {
  return course.display_title || course.title;
}

function searchableText(course: Course) {
  return [
    courseName(course),
    course.title,
    course.description,
    course.short_description,
    course.card_short_description,
    course.technology_name,
    course.language.name,
    course.language.slug,
    course.category.name,
    course.category.slug,
  ].filter(Boolean).join(" ").toLocaleLowerCase();
}

export function useCourseCatalog(courses: Course[]) {
  const { preferences, updatePreferences, resetPreferences } = useCourseViewPreferences();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);

  const filteredCourses = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const filtered = courses.filter((course) => (
      (!term || searchableText(course).includes(term))
      && (!category || course.category.slug === category)
      && (!level || course.level === level)
    ));

    return filtered.map((course, index) => ({ course, index })).sort((left, right) => {
      const sort = preferences.sortBy;
      if (sort === "name-asc") return courseName(left.course).localeCompare(courseName(right.course)) || left.index - right.index;
      if (sort === "name-desc") return courseName(right.course).localeCompare(courseName(left.course)) || left.index - right.index;
      if (sort === "most-lessons") return (right.course.lesson_count ?? 0) - (left.course.lesson_count ?? 0) || left.index - right.index;
      if (sort === "most-modules") return (right.course.module_count ?? 0) - (left.course.module_count ?? 0) || left.index - right.index;
      return left.index - right.index;
    }).map(({ course }) => course);
  }, [category, courses, level, preferences.sortBy, query]);

  const pages = Math.max(1, Math.ceil(filteredCourses.length / preferences.pageSize));
  const currentPage = Math.min(page, pages);
  const visibleCourses = filteredCourses.slice((currentPage - 1) * preferences.pageSize, currentPage * preferences.pageSize);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const setSort = (sortBy: CourseSort) => {
    updatePreferences({ sortBy });
    setPage(1);
  };

  const setPageSize = (pageSize: typeof preferences.pageSize) => {
    updatePreferences({ pageSize });
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setLevel("");
    setPage(1);
  };

  return {
    query,
    category,
    level,
    page: currentPage,
    pages,
    filteredCourses,
    visibleCourses,
    preferences,
    setQuery: (value: string) => updateFilter(setQuery, value),
    setCategory: (value: string) => updateFilter(setCategory, value),
    setLevel: (value: string) => updateFilter(setLevel, value),
    setPage,
    setSort,
    setPageSize,
    updatePreferences,
    clearFilters,
    resetPreferences,
  };
}
