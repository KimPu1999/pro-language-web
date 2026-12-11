import { notFound, redirect } from "next/navigation";
import { getAllStaticSyntaxReferenceParams, getStaticSyntaxReference } from "@/lib/static-course-content";

export function generateStaticParams() { return getAllStaticSyntaxReferenceParams(); }
export const dynamicParams = false;

export default async function SyntaxReferencePage({ params }: { params: Promise<{ slug: string; referenceSlug: string }> }) {
  const { slug, referenceSlug } = await params;
  const reference = getStaticSyntaxReference(slug, referenceSlug);
  if (!reference) notFound();
  redirect(`/courses/${slug}/syntax/${reference.slug}`);
}
