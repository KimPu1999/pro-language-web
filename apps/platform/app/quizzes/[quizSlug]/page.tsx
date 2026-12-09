import { notFound } from "next/navigation";
import { QuizPlayer } from "@/components/phase05";
import { getQuiz } from "@/lib/static-content/quizzes";
export default async function QuizPage({ params }: { params: Promise<{ quizSlug: string }> }) { const { quizSlug } = await params; const quiz = getQuiz(quizSlug); if (!quiz) notFound(); return <QuizPlayer quiz={quiz} />; }
