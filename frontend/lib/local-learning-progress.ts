import type { CourseProgress } from "./types";

type LocalProgressCourse = {
  title: string;
  modules: Array<{
    id: string;
    title: string;
    order_index: number;
    lessons: Array<{ id: string; title: string; order_index: number; duration_minutes?: number }>;
  }>;
};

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
    window.dispatchEvent(new CustomEvent("cm:learning-progress-changed", { detail: { courseSlug } }));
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

/** Build the same progress shape as the optional account API using browser-local state. */
export function getLocalCourseProgress(courseSlug: string, course: LocalProgressCourse): CourseProgress {
  const states = read(courseSlug);
  const lessons = course.modules.flatMap(module => module.lessons.map(lesson => {
    const state = states[lesson.id] ?? { completed: false, bookmarked: false, lastVisitedAt: null };
    return {
      lesson_id: lesson.id,
      title: lesson.title,
      position: lesson.order_index,
      module_id: module.id,
      module_title: module.title,
      module_position: module.order_index,
      completed: state.completed,
      last_visited_at: state.lastVisitedAt,
    };
  }));
  const modules = course.modules.map(module => {
    const moduleLessons = lessons.filter(lesson => lesson.module_id === module.id);
    const completed = moduleLessons.filter(lesson => lesson.completed).length;
    return {
      module_id: module.id,
      title: module.title,
      position: module.order_index,
      total_lessons: moduleLessons.length,
      completed_lessons: completed,
      progress_percent: moduleLessons.length ? (completed / moduleLessons.length) * 100 : 0,
    };
  });
  const total = lessons.length;
  const completed = lessons.filter(lesson => lesson.completed).length;
  const lastVisited = lessons
    .filter(lesson => lesson.last_visited_at)
    .sort((left, right) => String(right.last_visited_at).localeCompare(String(left.last_visited_at)))[0];
  return {
    course_slug: courseSlug,
    course_title: course.title,
    enrolled: false,
    total_lessons: total,
    completed_lessons: completed,
    progress_percent: total ? (completed / total) * 100 : 0,
    last_visited_lesson_id: lastVisited?.lesson_id ?? null,
    modules,
    lessons,
  };
}
