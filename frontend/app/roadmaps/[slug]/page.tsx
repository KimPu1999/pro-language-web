import { Phase11RoadmapDetail } from "@/components/phase11-studio";
export default async function RoadmapPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <Phase11RoadmapDetail slug={slug} />; }
