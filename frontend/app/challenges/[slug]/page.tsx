import { Phase11ChallengeDetail } from "@/components/phase11-studio";
export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <Phase11ChallengeDetail slug={slug} />; }
