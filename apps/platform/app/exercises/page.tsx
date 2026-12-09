import { ExerciseLibrary } from "@/components/phase05";
import { getAllExercises } from "@/lib/static-content/exercises";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata = pageMetadata({ title: "Programming Exercises", description: "Practice programming with public exercises, starter code, tests, and guided learning context.", path: "/exercises" });
export default function ExercisesPage() { return <ExerciseLibrary exercises={getAllExercises()} />; }
