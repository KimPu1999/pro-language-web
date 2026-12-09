import { ToolDetail } from "@/components/tools-catalog";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const title = slug.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); return pageMetadata({ title: `${title} Tool`, description: `${title} is a browser-based developer tool in CodeMaster Academy.`, path: `/tools/${slug}` }); }
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ToolDetail slug={slug} />;
}
