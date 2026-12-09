"use client";

import { useEffect, useState } from "react";

export type CurriculumViewMode = "grid" | "list" | "table";
export type CurriculumGridColumns = 1 | 2 | 3;
export type CurriculumPageSize = 10 | 20 | 50;
export type CurriculumSort = "default" | "name-asc" | "name-desc" | "most-lessons" | "progress-asc" | "progress-desc";

export type CurriculumPreferences = {
  viewMode: CurriculumViewMode;
  gridColumns: CurriculumGridColumns;
  pageSize: CurriculumPageSize;
  sortBy: CurriculumSort;
};

const defaults: CurriculumPreferences = { viewMode: "grid", gridColumns: 2, pageSize: 20, sortBy: "default" };
const modes: CurriculumViewMode[] = ["grid", "list", "table"];
const columns: CurriculumGridColumns[] = [1, 2, 3];
const pageSizes: CurriculumPageSize[] = [10, 20, 50];
const sorts: CurriculumSort[] = ["default", "name-asc", "name-desc", "most-lessons", "progress-asc", "progress-desc"];

function read(key: string): CurriculumPreferences {
  if (typeof window === "undefined") return defaults;
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "null") as Partial<CurriculumPreferences> | null;
    if (!value || typeof value !== "object") return defaults;
    return {
      viewMode: modes.includes(value.viewMode as CurriculumViewMode) ? value.viewMode as CurriculumViewMode : defaults.viewMode,
      gridColumns: columns.includes(value.gridColumns as CurriculumGridColumns) ? value.gridColumns as CurriculumGridColumns : defaults.gridColumns,
      pageSize: pageSizes.includes(value.pageSize as CurriculumPageSize) ? value.pageSize as CurriculumPageSize : defaults.pageSize,
      sortBy: sorts.includes(value.sortBy as CurriculumSort) ? value.sortBy as CurriculumSort : defaults.sortBy,
    };
  } catch {
    return defaults;
  }
}

export function useCurriculumPreferences(scope: "course-detail" | "module-detail") {
  const key = `codemaster-${scope}-curriculum-preferences-v1`;
  const [preferences, setPreferences] = useState<CurriculumPreferences>(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => { setPreferences(read(key)); setReady(true); }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(key, JSON.stringify(preferences)); } catch { /* Storage is optional. */ }
  }, [key, preferences, ready]);

  return {
    preferences,
    ready,
    updatePreferences: (patch: Partial<CurriculumPreferences>) => setPreferences(current => ({ ...current, ...patch })),
    resetPreferences: () => setPreferences(defaults),
  };
}
