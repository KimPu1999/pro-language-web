import { notFound } from "next/navigation";
import { CourseExamples } from "@/components/course-examples";
import { getAllStaticCourseParams, getStaticCourseDetail, getStaticCourseExamples } from "@/lib/static-course-content";

export function generateStaticParams() { return getAllStaticCourseParams(); }
export const dynamicParams = false;

export default async function CourseExamplesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  const examples = getStaticCourseExamples(slug);
  return <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8"><p className="text-sm text-muted">{course.title}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-text sm:text-4xl">Practical examples</h1><p className="mt-3 max-w-3xl leading-7 text-paragraph">Build confidence by working through twenty course-level scenarios, from guided foundations to professional review exercises.</p><CourseExamples courseSlug={course.slug} examples={examples} /></main>;
}
