import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { getAllStaticModuleParams, getStaticCourseDetail, getStaticCourseLearning } from "@/lib/static-course-content";
import { TechnologyNavigation } from "@/components/technology-navigation";
import { ModuleCurriculum, type CurriculumModule } from "@/components/curriculum-viewer";
import { ModuleIcon } from "@/components/curriculum-icons";
import { LearningNavigation } from "@/components/learning/learning-navigation";
import { LocalizedModuleHeading } from "@/components/localized-course-heading";

export function generateStaticParams() { return getAllStaticModuleParams(); }
export const dynamicParams = false;

export default async function ModulePage({ params }: { params: Promise<{ slug: string; moduleSlug: string }> }) {
  const { slug, moduleSlug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  const learningCourse = getStaticCourseLearning(slug);
  if (!learningCourse) notFound();
  const moduleIndex = course.modules.findIndex((item) => item.slug === moduleSlug);
  const selectedModule = course.modules[moduleIndex];
  if (!selectedModule) notFound();
  const previous = course.modules[moduleIndex - 1];
  const next = course.modules[moduleIndex + 1];
  const curriculumModule: CurriculumModule = { id: selectedModule.id, slug: selectedModule.slug, title: selectedModule.title, order_index: selectedModule.order_index, description: selectedModule.description, learning_objectives: selectedModule.learning_objectives, lessons: selectedModule.lessons.map(lesson => ({ id: lesson.id, title: lesson.title, slug: lesson.slug, order_index: lesson.order_index, duration_minutes: lesson.duration_minutes })) };

  return <main className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug} />
    <nav className="mt-7 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted" aria-label="Module breadcrumbs"><Link href={`/courses/${course.slug}`} className="max-w-full truncate text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{course.title}</Link><span aria-hidden="true">/</span><span aria-current="page">Module {selectedModule.order_index}</span></nav>
    <LearningNavigation courseSlug={course.slug} course={learningCourse} currentModuleId={selectedModule.id} currentLessonId={selectedModule.lessons[0]?.id} mode="module" />
    <header className="mt-8 min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-6"><div className="flex min-w-0 items-start gap-3 sm:gap-4"><ModuleIcon title={selectedModule.title} /><div className="min-w-0 flex-1"><p className="text-xs font-semibold tracking-[.18em] text-accent">Module {selectedModule.order_index}</p><LocalizedModuleHeading title={selectedModule.title} titleMm={selectedModule.title_mm} description={selectedModule.description} descriptionMm={selectedModule.description_mm} /><p className="mt-4 inline-flex max-w-full items-center gap-1.5 text-xs text-muted"><BookOpen size={14} className="shrink-0 text-accent" />{selectedModule.lessons.length} lessons</p></div></div>{selectedModule.learning_objectives && <div className="mt-5 border-l-2 border-line-active pl-4 text-sm leading-7 text-paragraph"><span className="font-medium text-text">Learning objectives</span><p className="mt-1 whitespace-pre-line">{selectedModule.learning_objectives}</p></div>}</header>
    <section className="mt-8" aria-labelledby="module-lessons-title"><h2 id="module-lessons-title" className="mb-3 text-lg font-semibold text-text">Lessons in this module</h2><ModuleCurriculum courseSlug={course.slug} module={curriculumModule} /></section>
    <nav className="mt-8 flex max-w-3xl flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm" aria-label="Module navigation"><Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><ArrowLeft size={15} aria-hidden="true" /> Course overview</Link><span className="flex flex-wrap gap-2">{previous && <Link href={`/courses/${course.slug}/modules/${previous.slug}`} className="rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Previous module</Link>}{next && <Link href={`/courses/${course.slug}/modules/${next.slug}`} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Next module <ArrowRight size={15} aria-hidden="true" /></Link>}</span></nav>
  </main>;
}
