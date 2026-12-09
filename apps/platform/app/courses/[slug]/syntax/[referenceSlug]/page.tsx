import { notFound } from "next/navigation";
import { SyntaxReferenceDetail } from "@/components/syntax-reference-library";
import { getAllSyntaxReferenceRoutes, getSyntaxReference } from "@/lib/static-content/syntax";

export const dynamicParams = false;
export function generateStaticParams() { return getAllSyntaxReferenceRoutes(); }

export default async function SyntaxReferencePage({ params }: { params: Promise<{ slug: string; referenceSlug: string }> }) {
  const { slug, referenceSlug } = await params;
  const item = getSyntaxReference(slug, referenceSlug);
  if (!item) notFound();
  return <SyntaxReferenceDetail courseSlug={slug} item={item} />;
}
