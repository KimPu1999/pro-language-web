import { ExerciseLibrary } from "@/components/phase05";
import { getAllExercises } from "@/lib/static-content/exercises";
export default function ExercisesPage() { return <ExerciseLibrary exercises={getAllExercises()} />; }
