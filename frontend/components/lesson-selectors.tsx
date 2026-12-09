"use client";
import { useRouter } from "next/navigation";
import type { CourseLearning } from "@/lib/types";

export function LessonSelectors({ courseSlug, course, currentModuleId, currentLessonId }: { courseSlug: string; course: CourseLearning; currentModuleId: string; currentLessonId: string }) {
  const router = useRouter(); const lessons = course.modules.flatMap(module => module.lessons);
  function goLesson(id: string) { const lesson = lessons.find(item => item.id === id); if (lesson) router.push(`/learn/${courseSlug}/${lesson.slug}`); }
  function goModule(id: string) { const selectedModule = course.modules.find(item => item.id === id); const lesson = selectedModule?.lessons[0]; if (lesson) router.push(`/learn/${courseSlug}/${lesson.slug}`); }
  return <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs text-muted">Module<select className="mt-1 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition-colors hover:border-line-hover focus:border-focus focus:ring-2 focus:ring-focus/30" value={currentModuleId} onChange={event => goModule(event.target.value)} aria-label="Current module">{course.modules.map(module => <option key={module.id} value={module.id}>{module.order_index}. {module.title}</option>)}</select></label><label className="text-xs text-muted">Lesson<select className="mt-1 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-text outline-none transition-colors hover:border-line-hover focus:border-focus focus:ring-2 focus:ring-focus/30" value={currentLessonId} onChange={event => goLesson(event.target.value)} aria-label="Current lesson">{lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.order_index}. {lesson.title}</option>)}</select></label></div>;
}
