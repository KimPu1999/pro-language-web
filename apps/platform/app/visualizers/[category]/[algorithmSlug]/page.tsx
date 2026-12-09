import { notFound } from "next/navigation";
import { AlgorithmLab } from "@/components/phase05";
import { algorithmDefinitions } from "@/lib/learning/algorithms";
export const dynamicParams = false;
export function generateStaticParams() { return algorithmDefinitions.map((item) => ({ category: item.category, algorithmSlug: item.slug })); }
export default async function VisualizerPage({ params }: { params: Promise<{ category: string; algorithmSlug: string }> }) { const { category, algorithmSlug } = await params; if (!algorithmDefinitions.some((item) => item.category === category && item.slug === algorithmSlug)) notFound(); return <AlgorithmLab initialSlug={algorithmSlug} />; }
