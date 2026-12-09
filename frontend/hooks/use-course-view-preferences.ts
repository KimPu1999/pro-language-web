"use client";

import { useEffect, useState } from "react";

export type CourseViewMode = "grid" | "list" | "table";
export type GridColumns = 1 | 2 | 3 | 4;
export type PageSize = 10 | 20 | 50 | 100;
export type CourseSort = "default" | "name-asc" | "name-desc" | "most-lessons" | "most-modules";

export type CourseCatalogPreferences = {
  viewMode: CourseViewMode;
  gridColumns: GridColumns;
  pageSize: PageSize;
  sortBy: CourseSort;
};

export const defaultCourseCatalogPreferences: CourseCatalogPreferences = {
  viewMode: "grid",
  gridColumns: 3,
  pageSize: 20,
  sortBy: "default",
};

const storageKey = "codemaster-course-catalog-preferences-v1";
const viewModes: CourseViewMode[] = ["grid", "list", "table"];
const gridColumns: GridColumns[] = [1, 2, 3, 4];
const pageSizes: PageSize[] = [10, 20, 50, 100];
const sorts: CourseSort[] = ["default", "name-asc", "name-desc", "most-lessons", "most-modules"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readPreferences(): CourseCatalogPreferences {
  if (typeof window === "undefined") return defaultCourseCatalogPreferences;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
    if (!isObject(parsed)) return defaultCourseCatalogPreferences;
    return {
      viewMode: viewModes.includes(parsed.viewMode as CourseViewMode) ? parsed.viewMode as CourseViewMode : defaultCourseCatalogPreferences.viewMode,
      gridColumns: gridColumns.includes(parsed.gridColumns as GridColumns) ? parsed.gridColumns as GridColumns : defaultCourseCatalogPreferences.gridColumns,
      pageSize: pageSizes.includes(parsed.pageSize as PageSize) ? parsed.pageSize as PageSize : defaultCourseCatalogPreferences.pageSize,
      sortBy: sorts.includes(parsed.sortBy as CourseSort) ? parsed.sortBy as CourseSort : defaultCourseCatalogPreferences.sortBy,
    };
  } catch {
    return defaultCourseCatalogPreferences;
  }
}

export function useCourseViewPreferences() {
  const [preferences, setPreferences] = useState<CourseCatalogPreferences>(defaultCourseCatalogPreferences);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPreferences(readPreferences());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // Storage may be disabled or full; in-memory preferences still work.
    }
  }, [preferences, ready]);

  const updatePreferences = (patch: Partial<CourseCatalogPreferences>) => {
    setPreferences((current) => ({ ...current, ...patch }));
  };

  const resetPreferences = () => setPreferences(defaultCourseCatalogPreferences);

  return { preferences, updatePreferences, resetPreferences };
}
