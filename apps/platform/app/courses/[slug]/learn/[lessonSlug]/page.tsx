import { notFound } from "next/navigation";
import LessonPage from "@/components/lesson-page";
import { getCourseBySlug } from "@/lib/static-content/courses";
import { getAllPublishedLessonRoutes, getCourseModules } from "@/lib/static-content/modules";
import { getLessonBySlug } from "@/lib/static-content/lessons";

export const dynamicParams = false;
export function generateStaticParams() { return getAllPublishedLessonRoutes(); }
export default async function LessonRoute({ params }: { params: Promise<{ slug: string; lessonSlug: string }> }) { const { slug, lessonSlug } = await params; const course = getCourseBySlug(slug); const lesson = getLessonBySlug(slug, lessonSlug); if (!course || !lesson) notFound(); return <LessonPage course={course} lesson={lesson} modules={getCourseModules(slug)} />; }
