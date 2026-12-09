import { notFound } from "next/navigation";
import { ExerciseWorkspace } from "@/components/phase05";
import { getExercise } from "@/lib/static-content/exercises";
export default async function ExercisePage({ params }: { params: Promise<{ courseSlug: string; exerciseSlug: string }> }) { const { courseSlug, exerciseSlug } = await params; const exercise = getExercise(courseSlug, exerciseSlug); if (!exercise) notFound(); return <ExerciseWorkspace exercise={exercise} />; }
