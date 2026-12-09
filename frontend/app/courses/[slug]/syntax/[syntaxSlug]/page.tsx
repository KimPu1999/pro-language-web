import { notFound } from "next/navigation";
import { SyntaxReferenceDetail } from "@/components/syntax-reference-library";
import { getAllStaticSyntaxRoutes, getStaticCourseDetail, getStaticSyntaxIndex, getStaticSyntaxReference } from "@/lib/static-course-content";

export const dynamicParams = false;
export function generateStaticParams() { return getAllStaticSyntaxRoutes(); }

export default async function CourseSyntaxReferencePage({ params }: { params: Promise<{ slug: string; syntaxSlug: string }> }) {
  const { slug, syntaxSlug } = await params;
  const course = getStaticCourseDetail(slug);
  const item = getStaticSyntaxReference(slug, syntaxSlug);
  if (!course || !item) notFound();
  return <SyntaxReferenceDetail courseSlug={slug} item={item} navigation={getStaticSyntaxIndex(slug)} />;
}
