import { notFound, redirect } from "next/navigation";
import { getStaticSyntaxReference } from "@/lib/static-course-content";

export default async function SyntaxReferencePage({ params }: { params: Promise<{ slug: string; referenceSlug: string }> }) {
  const { slug, referenceSlug } = await params;
  const reference = getStaticSyntaxReference(slug, referenceSlug);
  if (!reference) notFound();
  redirect(`/courses/${slug}/syntax/${reference.slug}`);
}
