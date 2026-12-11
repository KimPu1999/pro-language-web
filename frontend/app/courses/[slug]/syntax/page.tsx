import { notFound } from "next/navigation";
import { SyntaxReferenceLibrary } from "@/components/syntax-reference-library";
import { getAllStaticCourseParams, getStaticCourseDetail, getStaticSyntaxIndex } from "@/lib/static-course-content";

export function generateStaticParams() { return getAllStaticCourseParams(); }
export const dynamicParams = false;

export default async function CourseSyntaxPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  return <main><header className="mx-auto w-full max-w-7xl px-5 pt-8 lg:px-8"><p className="text-sm text-accent">{course.title}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-text sm:text-4xl">Syntax reference</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-muted">Search the published, version-aware reference inventory for this course. Open an entry for its definition, signature, examples, and verification status.</p></header><SyntaxReferenceLibrary courseSlug={slug} items={getStaticSyntaxIndex(slug)} /></main>;
}
