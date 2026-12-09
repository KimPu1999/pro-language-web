import { getAllCourseSlugs, getCourseBySlug } from "./courses";
import { getCourseModules } from "./modules";
import { getLessonBySlug } from "./lessons";
import type { StaticExercise } from "./types";

export type StaticExerciseRecord = StaticExercise & { courseSlug: string; courseTitle: string; moduleId: string; moduleTitle: string; lessonTitle: string; lessonSlug: string };
let exercisesCache: StaticExerciseRecord[] | undefined;
export function getAllExercises(): StaticExerciseRecord[] { if (exercisesCache) return exercisesCache; exercisesCache = getAllCourseSlugs().flatMap((courseSlug) => { const course = getCourseBySlug(courseSlug); return getCourseModules(courseSlug).flatMap((module) => module.lessons.flatMap((lessonMeta) => { const lesson = getLessonBySlug(courseSlug, lessonMeta.slug); return (lesson?.exercises ?? []).map((exercise) => ({ ...exercise, courseSlug, courseTitle: course?.title ?? courseSlug, moduleId: module.id, moduleTitle: module.title, lessonTitle: lessonMeta.title, lessonSlug: lessonMeta.slug })); })); }); return exercisesCache; }
export function getExercise(courseSlug: string, exerciseSlug: string) { return getAllExercises().find((exercise) => exercise.courseSlug === courseSlug && exercise.slug === exerciseSlug); }
