import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseDetail from "@/components/course-detail";
import { CourseDownloadAction } from "@/components/downloads/course-download-action";
import { getAllCourseSlugs, getCourseBySlug, getRelatedCourses } from "@/lib/static-content/courses";
import { getCourseModules } from "@/lib/static-content/modules";
import { getSyntaxReferencesForCourse } from "@/lib/static-content/syntax";
import { pageMetadata } from "@/lib/seo/metadata";
import { StructuredData } from "@/components/seo/structured-data";
import { breadcrumbSchema, courseSchema, itemListSchema } from "@/lib/seo/structured-data";

export const dynamicParams = false;
export function generateStaticParams() { return getAllCourseSlugs().map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const course = getCourseBySlug(slug); if (!course) return { title: "Course not found", robots: { index: false, follow: false } }; const description = course.seo_description || course.short_description || course.description || `Study ${course.title} through a published programming curriculum.`; return pageMetadata({ title: course.seo_title || course.title, description, path: `/courses/${slug}`, image: course.thumbnail }); }
export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const course = getCourseBySlug(slug); if (!course) notFound(); const modules = getCourseModules(slug); const lessons = modules.flatMap((module) => module.lessons); const crumbs = [{ name: "Courses", href: "/courses" }, { name: course.title }]; return <><StructuredData data={[courseSchema(course), breadcrumbSchema(crumbs), itemListSchema(`${course.title} curriculum`, lessons.slice(0, 100).map((lesson) => ({ name: lesson.title, path: `/courses/${course.slug}/learn/${lesson.slug}` })))]} /><CourseDetail course={course} modules={modules} related={getRelatedCourses(slug)} syntaxReferences={getSyntaxReferencesForCourse(slug)} /><div className="mx-auto -mt-8 max-w-6xl px-6 pb-10"><CourseDownloadAction courseSlug={course.slug} title={course.title} /></div></>; }
