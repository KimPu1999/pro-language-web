import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseDetail from "@/components/course-detail";
import { CourseDownloadAction } from "@/components/downloads/course-download-action";
import { getAllCourseSlugs, getCourseBySlug, getRelatedCourses } from "@/lib/static-content/courses";
import { getCourseModules } from "@/lib/static-content/modules";
import { getSyntaxReferencesForCourse } from "@/lib/static-content/syntax";

export const dynamicParams = false;
export function generateStaticParams() { return getAllCourseSlugs().map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const course = getCourseBySlug(slug); if (!course) return { title: "Course not found", robots: { index: false, follow: false } }; const description = course.seo_description || course.short_description || course.description; return { title: course.seo_title || course.title, description, alternates: { canonical: `/courses/${slug}` }, openGraph: { title: course.seo_title || course.title, description, images: course.thumbnail ? [{ url: course.thumbnail }] : undefined } }; }
export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const course = getCourseBySlug(slug); if (!course) notFound(); return <><CourseDetail course={course} modules={getCourseModules(slug)} related={getRelatedCourses(slug)} syntaxReferences={getSyntaxReferencesForCourse(slug)} /><div className="mx-auto -mt-8 max-w-6xl px-6 pb-10"><CourseDownloadAction courseSlug={course.slug} title={course.title} /></div></>; }
