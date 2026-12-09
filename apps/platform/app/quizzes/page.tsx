import { QuizLibrary } from "@/components/phase05";
import { getAllQuizzes } from "@/lib/static-content/quizzes";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata = pageMetadata({ title: "Programming Quizzes", description: "Review programming concepts with public knowledge checks linked to published lessons.", path: "/quizzes" });
export default function QuizzesPage() { return <QuizLibrary quizzes={getAllQuizzes()} />; }
