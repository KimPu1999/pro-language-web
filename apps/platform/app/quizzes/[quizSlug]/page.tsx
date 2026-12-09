import { notFound } from "next/navigation";
import { QuizPlayer } from "@/components/phase05";
import { getQuiz } from "@/lib/static-content/quizzes";
import { pageMetadata } from "@/lib/seo/metadata";
export async function generateMetadata({ params }: { params: Promise<{ quizSlug: string }> }) { const { quizSlug } = await params; const quiz = getQuiz(quizSlug); return quiz ? pageMetadata({ title: quiz.title, description: quiz.explanation || `Knowledge check for ${quiz.lessonTitle}.`, path: `/quizzes/${quizSlug}`, type: "article" }) : { title: "Quiz not found", robots: { index: false, follow: false } }; }
export default async function QuizPage({ params }: { params: Promise<{ quizSlug: string }> }) { const { quizSlug } = await params; const quiz = getQuiz(quizSlug); if (!quiz) notFound(); return <QuizPlayer quiz={quiz} />; }
