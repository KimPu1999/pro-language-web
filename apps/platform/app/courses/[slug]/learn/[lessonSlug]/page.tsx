import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonPage from "@/components/lesson-page";
import { getCourseBySlug } from "@/lib/static-content/courses";
import { getAllPublishedLessonRoutes, getCourseModules } from "@/lib/static-content/modules";
import { getLessonBySlug } from "@/lib/static-content/lessons";
import { pageMetadata } from "@/lib/seo/metadata";
import { StructuredData } from "@/components/seo/structured-data";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { breadcrumbSchema, learningResourceSchema } from "@/lib/seo/structured-data";

export const dynamicParams = false;
export function generateStaticParams() { return getAllPublishedLessonRoutes(); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string; lessonSlug: string }> }): Promise<Metadata> { const { slug, lessonSlug } = await params; const course = getCourseBySlug(slug); const lesson = getCourseModules(slug).flatMap((item) => item.lessons).find((item) => item.slug === lessonSlug); if (!course || !lesson) return { title: "Lesson not found", robots: { index: false, follow: false } }; return pageMetadata({ title: `${lesson.title} — ${course.title}`, description: lesson.description || `Study ${lesson.title} in the ${course.title} course.`, path: `/courses/${slug}/learn/${lessonSlug}`, type: "article" }); }
export default async function LessonRoute({ params }: { params: Promise<{ slug: string; lessonSlug: string }> }) { const { slug, lessonSlug } = await params; const course = getCourseBySlug(slug); const lesson = getLessonBySlug(slug, lessonSlug); if (!course || !lesson) notFound(); const module = getCourseModules(slug).find((item) => item.id === lesson.module_id); const crumbs = [{ name: "Courses", href: "/courses" }, { name: course.title, href: `/courses/${course.slug}` }, { name: lesson.title }]; return <><div className="mx-auto max-w-[800px] px-4 pt-6 sm:px-6 lg:pt-10"><Breadcrumbs items={crumbs} /></div><StructuredData data={[learningResourceSchema({ title: lesson.title, description: lesson.description || `Study ${lesson.title}.`, path: `/courses/${slug}/learn/${lessonSlug}`, courseTitle: course.title, moduleTitle: module?.title }), breadcrumbSchema(crumbs)]} /><LessonPage course={course} lesson={lesson} modules={getCourseModules(slug)} /></>; }
