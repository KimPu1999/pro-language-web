import { QuizLibrary } from "@/components/phase05";
import { getAllQuizzes } from "@/lib/static-content/quizzes";
export default function QuizzesPage() { return <QuizLibrary quizzes={getAllQuizzes()} />; }
