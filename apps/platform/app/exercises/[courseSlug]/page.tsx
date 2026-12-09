import { notFound } from "next/navigation";
import { ExerciseLibrary } from "@/components/phase05";
import { getAllCourseSlugs, getCourseBySlug } from "@/lib/static-content/courses";
import { getAllExercises } from "@/lib/static-content/exercises";
export const dynamicParams = false;
export function generateStaticParams() { return getAllCourseSlugs().map((courseSlug) => ({ courseSlug })); }
export default async function CourseExercisesPage({ params }: { params: Promise<{ courseSlug: string }> }) { const { courseSlug } = await params; if (!getCourseBySlug(courseSlug)) notFound(); return <ExerciseLibrary exercises={getAllExercises()} initialCourse={courseSlug} />; }
