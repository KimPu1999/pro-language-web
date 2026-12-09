import { Dashboard } from "@/components/phase05";
import { getAllPublishedLessonRoutes } from "@/lib/static-content/modules";
import { getAllExercises } from "@/lib/static-content/exercises";
import { getAllCourses } from "@/lib/static-content/courses";
import { getCourseModules } from "@/lib/static-content/modules";
export default function DashboardPage() {
  const lessonRoutes = Object.fromEntries(getAllCourses().flatMap((course) => getCourseModules(course.slug).flatMap((module) => module.lessons.map((lesson) => [lesson.id, `/courses/${course.slug}/learn/${lesson.slug}`]))));
  return <Dashboard totalCourses={getAllCourses().length} totalLessons={getAllPublishedLessonRoutes().length} totalExercises={getAllExercises().length} lessonRoutes={lessonRoutes} />;
}
