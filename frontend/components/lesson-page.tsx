import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { getStaticLesson, getStaticLessonSyntaxReferences } from "@/lib/static-course-content";
import { LessonReader } from "@/components/lesson-reader";
import { LearningNavigation } from "@/components/learning/learning-navigation";
import { LessonNavigationButtons } from "@/components/learning/lesson-navigation-buttons";
import { TechnologyNavigation } from "@/components/technology-navigation";
import { LocalizedLessonHeading } from "@/components/localized-course-heading";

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

  return <main className="mx-auto min-w-0 w-full max-w-6xl px-4 py-3 sm:px-5 sm:py-5 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug} />
    <nav className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line/70 pb-2 text-xs" aria-label="Lesson breadcrumbs"><Link href={`/courses/${courseSlug}`} className="inline-flex shrink-0 items-center gap-1 text-paragraph transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><ArrowLeft size={13} aria-hidden="true" /> Course contents</Link><ChevronRight className="shrink-0 text-muted" size={13} aria-hidden="true" /><Link href={`/courses/${courseSlug}`} className="max-w-[32vw] truncate text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{course.language.name}</Link>{currentModule && <><ChevronRight className="shrink-0 text-muted" size={13} aria-hidden="true" /><Link href={`/courses/${courseSlug}/modules/${currentModule.slug}`} className="min-w-0 max-w-[42vw] truncate text-paragraph transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{currentModule.title}</Link></>}<Link href={reportHref} className="ml-auto shrink-0 text-muted underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Report issue</Link></nav>
    {currentModule && <LearningNavigation courseSlug={courseSlug} course={course} currentModuleId={currentModule.id} currentLessonId={lesson.id} />}
    <header className="mt-3 min-w-0 w-full max-w-[var(--lesson-reading-width)]"><p className="text-xs font-semibold text-accent">{currentModule ? `Module ${currentModule.order_index}` : "Lesson"} · Lesson {lesson.order_index} · {lesson.duration_minutes ?? 30} min</p><LocalizedLessonHeading title={lesson.title} titleMm={lesson.title_mm} /></header>
    <div className="lesson-reader-shell mt-3 min-w-0 w-full max-w-[var(--lesson-reading-width)]"><LessonReader key={lesson.id} lesson={lesson} syntaxReferences={getStaticLessonSyntaxReferences(courseSlug, lesson)} course={course} courseId={course.id} courseSlug={courseSlug} courseTitle={course.title} moduleTitle={currentModule?.title} modulePosition={currentModule?.order_index} /></div>
    <LessonNavigationButtons courseSlug={courseSlug} previous={previous} next={next} />
  </main>;
}
