import { notFound } from "next/navigation";
import { ExerciseWorkspace } from "@/components/phase05";
import { getExercise } from "@/lib/static-content/exercises";
import { pageMetadata } from "@/lib/seo/metadata";
export async function generateMetadata({ params }: { params: Promise<{ courseSlug: string; exerciseSlug: string }> }) { const { courseSlug, exerciseSlug } = await params; const exercise = getExercise(courseSlug, exerciseSlug); return exercise ? pageMetadata({ title: exercise.title, description: exercise.description_en, path: `/exercises/${courseSlug}/${exerciseSlug}`, type: "article" }) : { title: "Exercise not found", robots: { index: false, follow: false } }; }
export default async function ExercisePage({ params }: { params: Promise<{ courseSlug: string; exerciseSlug: string }> }) { const { courseSlug, exerciseSlug } = await params; const exercise = getExercise(courseSlug, exerciseSlug); if (!exercise) notFound(); return <ExerciseWorkspace exercise={exercise} />; }
