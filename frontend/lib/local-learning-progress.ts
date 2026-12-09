export type LocalLessonState = {
  completed: boolean;
  bookmarked: boolean;
  lastVisitedAt: string | null;
};

type LocalCourseState = Record<string, LocalLessonState>;

function storageKey(courseSlug: string) {
  return `cm_learning_progress:${courseSlug}`;
}

function read(courseSlug: string): LocalCourseState {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey(courseSlug)) ?? "{}");
    return value && typeof value === "object" ? value as LocalCourseState : {};
  } catch {
    return {};
  }
}

function write(courseSlug: string, value: LocalCourseState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(courseSlug), JSON.stringify(value));
  } catch {
    // Storage can be disabled in private or embedded browser contexts.
  }
}

export function getLocalLessonState(courseSlug: string, lessonId: string): LocalLessonState {
  return read(courseSlug)[lessonId] ?? { completed: false, bookmarked: false, lastVisitedAt: null };
}

export function saveLocalLessonState(courseSlug: string, lessonId: string, state: Partial<LocalLessonState>) {
  const current = getLocalLessonState(courseSlug, lessonId);
  write(courseSlug, { ...read(courseSlug), [lessonId]: { ...current, ...state } });
}

export function getLocalCompletedLessonIds(courseSlug: string) {
  return Object.entries(read(courseSlug)).filter(([, state]) => state.completed).map(([lessonId]) => lessonId);
}
