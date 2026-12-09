import { Dashboard } from "@/components/phase05";
import { getAllPublishedLessonRoutes } from "@/lib/static-content/modules";
import { getAllExercises } from "@/lib/static-content/exercises";
export default function DashboardPage() { return <Dashboard totalLessons={getAllPublishedLessonRoutes().length} totalExercises={getAllExercises().length} />; }
