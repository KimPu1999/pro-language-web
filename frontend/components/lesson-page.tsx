import Link from "next/link";
import { notFound } from "next/navigation";
import { getStaticLesson } from "@/lib/static-course-content";
import { LessonReader } from "@/components/lesson-reader";
import { LessonSelectors } from "@/components/lesson-selectors";
import { TechnologyNavigation } from "@/components/technology-navigation";

export async function LessonPageContent({ courseSlug, lessonSlug }: { courseSlug: string; lessonSlug: string }) {
  const record = getStaticLesson(courseSlug, lessonSlug);
  if (!record) notFound();
  const { course, lesson } = record;
  const lessons = course.modules.flatMap(module => module.lessons);
  const index = lessons.findIndex(item => item.id === lesson.id);
  const currentModule = course.modules.find(module => module.lessons.some(item => item.id === lesson.id));
  const reportHref = `/contact?type=Course%20error&course=${encodeURIComponent(course.title)}&module=${encodeURIComponent(currentModule?.title ?? "")}&lesson=${encodeURIComponent(lesson.title)}&url=${encodeURIComponent(`/courses/${courseSlug}/learn/${lesson.slug}`)}`;

  return <main className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug}/>
    <div className="mt-7 flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4"><div className="flex min-w-0 items-center gap-3"><Link href={`/courses/${courseSlug}`} className="shrink-0 text-sm text-indigo-300 hover:text-white">{course.language.name}</Link><span className="text-slate-600">/</span><span className="truncate text-sm text-slate-500">{currentModule?.title}</span></div><div className="flex flex-wrap items-center gap-3"><Link href={`/courses/${courseSlug}`} className="text-sm text-slate-400 hover:text-white">Course contents</Link><Link href={reportHref} className="text-sm text-accent underline underline-offset-4">Report an issue</Link></div></div>
    {currentModule && <div className="mt-6"><LessonSelectors courseSlug={courseSlug} course={course} currentModuleId={currentModule.id} currentLessonId={lesson.id}/></div>}
    <header className="mt-9 max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">{currentModule ? `Module ${currentModule.order_index}` : "Lesson"} · {lesson.duration_minutes ?? 30} min</p><h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{lesson.title}</h1><p className="mt-3 text-sm text-slate-500">Read the explanation, inspect the examples, then verify the result yourself.</p></header>
    <div className="mt-8 max-w-3xl"><LessonReader key={lesson.id} lesson={lesson} courseId={course.id} courseSlug={courseSlug} courseTitle={course.title} moduleTitle={currentModule?.title} modulePosition={currentModule?.order_index}/></div>
    <nav className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm" aria-label="Lesson navigation">{lessons[index - 1] ? <Link className="text-slate-400 hover:text-white" href={`/courses/${courseSlug}/learn/${lessons[index - 1].slug}`}>← {lessons[index - 1].title}</Link> : <span/>}{lessons[index + 1] ? <Link className="rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-indigo-500" href={`/courses/${courseSlug}/learn/${lessons[index + 1].slug}`}>{lessons[index + 1].title} →</Link> : <Link className="rounded-md border border-line px-4 py-2 text-slate-300 hover:text-white" href={`/courses/${courseSlug}`}>Course overview</Link>}</nav>
  </main>;
}
