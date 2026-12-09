import { QuizLibrary } from "@/components/phase05";
import { getAllQuizzes } from "@/lib/static-content/quizzes";
export default function PracticePage() { return <QuizLibrary quizzes={getAllQuizzes()} />; }
