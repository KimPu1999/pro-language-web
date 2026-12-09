import { notFound } from "next/navigation";
import { AlgorithmLab } from "@/components/phase05";
import { algorithmDefinitions } from "@/lib/learning/algorithms";
import { pageMetadata } from "@/lib/seo/metadata";
export const dynamicParams = false;
export function generateStaticParams() { return algorithmDefinitions.map((item) => ({ category: item.category, algorithmSlug: item.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ category: string; algorithmSlug: string }> }) { const { category, algorithmSlug } = await params; const algorithm = algorithmDefinitions.find((item) => item.category === category && item.slug === algorithmSlug); return algorithm ? pageMetadata({ title: `${algorithm.title} Algorithm Visualizer`, description: algorithm.description, path: `/visualizers/${category}/${algorithmSlug}` }) : { title: "Visualizer not found", robots: { index: false, follow: false } }; }
export default async function VisualizerPage({ params }: { params: Promise<{ category: string; algorithmSlug: string }> }) { const { category, algorithmSlug } = await params; if (!algorithmDefinitions.some((item) => item.category === category && item.slug === algorithmSlug)) notFound(); return <AlgorithmLab initialSlug={algorithmSlug} />; }
