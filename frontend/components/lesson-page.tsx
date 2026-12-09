import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { getStaticLesson } from "@/lib/static-course-content";
import { LessonReader } from "@/components/lesson-reader";
import { LessonSelectors } from "@/components/lesson-selectors";
import { TechnologyNavigation } from "@/components/technology-navigation";

export async function LessonPageContent({ courseSlug, lessonSlug }: { courseSlug: string; lessonSlug: string }) {
  const record = getStaticLesson(courseSlug, lessonSlug);
  if (!record) notFound();
  const { course, lesson } = record;
  const lessons = course.modules.flatMap((module) => module.lessons);
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const currentModule = course.modules.find((module) => module.lessons.some((item) => item.id === lesson.id));
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const reportHref = `/contact?type=Course%20error&course=${encodeURIComponent(course.title)}&module=${encodeURIComponent(currentModule?.title ?? "")}&lesson=${encodeURIComponent(lesson.title)}&url=${encodeURIComponent(`/courses/${courseSlug}/learn/${lesson.slug}`)}`;

  return <main className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug} />
    <nav className="mt-7 flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4 text-sm" aria-label="Lesson breadcrumbs"><div className="flex min-w-0 items-center gap-2"><Link href={`/courses/${courseSlug}`} className="max-w-[45vw] truncate text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{course.language.name}</Link><ChevronRight className="shrink-0 text-muted" size={14} aria-hidden="true" /><Link href={`/courses/${courseSlug}/modules/${currentModule?.slug}`} className="max-w-[45vw] truncate text-paragraph transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{currentModule?.title}</Link></div><div className="flex flex-wrap items-center gap-3"><Link href={`/courses/${courseSlug}`} className="inline-flex items-center gap-1 text-paragraph transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><ArrowLeft size={14} aria-hidden="true" /> Course contents</Link><Link href={reportHref} className="text-accent underline underline-offset-4 transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Report an issue</Link></div></nav>
    {currentModule && <div className="mt-6"><LessonSelectors courseSlug={courseSlug} course={course} currentModuleId={currentModule.id} currentLessonId={lesson.id} /></div>}
    <header className="mt-9 max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[.18em] text-accent">{currentModule ? `Module ${currentModule.order_index}` : "Lesson"} · {lesson.duration_minutes ?? 30} min</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-text sm:text-[2rem]">{lesson.title}</h1><p className="mt-3 text-sm text-muted">Read the explanation, inspect the examples, then verify the result yourself.</p></header>
    <div className="lesson-reader-shell mt-8 w-full max-w-[var(--lesson-reading-width)]"><LessonReader key={lesson.id} lesson={lesson} courseId={course.id} courseSlug={courseSlug} courseTitle={course.title} moduleTitle={currentModule?.title} modulePosition={currentModule?.order_index} /></div>
    <nav className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm" aria-label="Lesson navigation">{previous ? <Link className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={`/courses/${courseSlug}/learn/${previous.slug}`}><ArrowLeft size={15} aria-hidden="true" /><span className="truncate">{previous.title}</span></Link> : <Link href={`/courses/${courseSlug}/modules/${currentModule?.slug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><ArrowLeft size={15} aria-hidden="true" /> Back to module</Link>}{next ? <Link className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={`/courses/${courseSlug}/learn/${next.slug}`}><span className="truncate">{next.title}</span><ArrowRight size={15} aria-hidden="true" /></Link> : <Link className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={`/courses/${courseSlug}`}><ArrowLeft size={15} aria-hidden="true" /> Course overview</Link>}</nav>
  </main>;
}
