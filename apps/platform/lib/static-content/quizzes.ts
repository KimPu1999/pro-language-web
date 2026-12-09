import { getAllCourseSlugs, getCourseBySlug } from "./courses";
import { getCourseModules } from "./modules";
import { getLessonBySlug } from "./lessons";
export type StaticQuizRecord = { id: string; title: string; explanation: string; courseSlug: string; courseTitle: string; lessonSlug: string; lessonTitle: string; questions: Array<{ id: string; prompt: string; question_type: string; options: unknown[]; position: number; explanation: string }> };
let quizzesCache: StaticQuizRecord[] | undefined;
export function getAllQuizzes(): StaticQuizRecord[] { if (quizzesCache) return quizzesCache; quizzesCache = getAllCourseSlugs().flatMap((courseSlug) => { const course = getCourseBySlug(courseSlug); return getCourseModules(courseSlug).flatMap((module) => module.lessons.flatMap((lessonMeta) => { const lesson = getLessonBySlug(courseSlug, lessonMeta.slug); return lesson?.quiz ? [{ ...lesson.quiz, courseSlug, courseTitle: course?.title ?? courseSlug, lessonSlug: lessonMeta.slug, lessonTitle: lessonMeta.title }] : []; })); }); return quizzesCache; }
export function getQuiz(slug: string) { return getAllQuizzes().find((quiz) => `${quiz.courseSlug}-${quiz.id}` === slug || quiz.id === slug); }
