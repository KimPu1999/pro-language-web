import { notFound } from "next/navigation";
import { ExerciseLibrary } from "@/components/phase05";
import { getAllCourseSlugs, getCourseBySlug } from "@/lib/static-content/courses";
import { getAllExercises } from "@/lib/static-content/exercises";
import { pageMetadata } from "@/lib/seo/metadata";
export const dynamicParams = false;
export function generateStaticParams() { return getAllCourseSlugs().map((courseSlug) => ({ courseSlug })); }
export async function generateMetadata({ params }: { params: Promise<{ courseSlug: string }> }) { const { courseSlug } = await params; const course = getCourseBySlug(courseSlug); return course ? pageMetadata({ title: `${course.title} Exercises`, description: `Practice exercises for the ${course.title} course.`, path: `/exercises/${courseSlug}` }) : { title: "Exercises not found", robots: { index: false, follow: false } }; }
export default async function CourseExercisesPage({ params }: { params: Promise<{ courseSlug: string }> }) { const { courseSlug } = await params; if (!getCourseBySlug(courseSlug)) notFound(); return <ExerciseLibrary exercises={getAllExercises()} initialCourse={courseSlug} />; }
