import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { getAllStaticCourseParams, getStaticCourseDetail, getStaticCourseExamples, getStaticSyntaxIndex } from "@/lib/static-course-content";
import { StartLearningButton } from "@/components/start-learning-button";
import { CourseCurriculum, CourseProgressSummary, type CurriculumModule } from "@/components/curriculum-viewer";
import { ModuleIcon } from "@/components/curriculum-icons";
import { SyntaxReferenceLibrary } from "@/components/syntax-reference-library";
import { TechnologyNavigation } from "@/components/technology-navigation";
import { CourseExamples } from "@/components/course-examples";
import { LocalizedCourseHeading } from "@/components/localized-course-heading";

export function generateStaticParams() { return getAllStaticCourseParams(); }
export const dynamicParams = false;

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  const lessons = course.modules.flatMap((module) => module.lessons);
  const examples = getStaticCourseExamples(slug);
  const reportHref = `/contact?type=Course%20error&course=${encodeURIComponent(course.title)}&url=${encodeURIComponent(`/courses/${course.slug}`)}`;
  const curriculumModules: CurriculumModule[] = course.modules.map(module => ({
    id: module.id,
    slug: module.slug,
    title: module.title,
    title_mm: module.title_mm,
    order_index: module.order_index,
    description: module.description,
    description_mm: module.description_mm,
    learning_objectives: module.learning_objectives,
    lessons: module.lessons.map(lesson => ({ id: lesson.id, title: lesson.title, title_mm: lesson.title_mm, slug: lesson.slug, order_index: lesson.order_index, duration_minutes: lesson.duration_minutes })),
  }));

  return <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug} />
    <Link className="mt-7 inline-flex items-center gap-1 text-sm text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href="/courses"><ArrowRight className="rotate-180" size={14} aria-hidden="true" /> All courses</Link>
    <header className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"><div className="flex min-w-0 items-start gap-4"><ModuleIcon title={course.technology_name || course.title} size={22} /><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[.18em] text-accent">{course.language.name} · {course.level}</p><LocalizedCourseHeading title={course.title} titleMm={course.title_mm} description={course.description} descriptionMm={course.description_mm} /><div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted"><span><BookOpen className="mr-1.5 inline text-accent" size={14} aria-hidden="true" />{course.modules.length} modules</span><span><Clock className="mr-1.5 inline text-accent" size={14} aria-hidden="true" />{lessons.length} lessons</span><span>{course.duration_minutes ? `${Math.max(1, Math.round(course.duration_minutes / 60))} hours` : "Self-paced"}</span><span>{examples.length} practical examples</span></div></div></div><div className="w-full shrink-0 lg:w-44"><StartLearningButton courseSlug={course.slug} lessonSlug={lessons[0]?.slug ?? ""} /><Link href={reportHref} className="mt-2 block text-center text-xs text-muted underline underline-offset-4 hover:text-accent">Report a course issue</Link></div></div>
      <CourseProgressSummary courseSlug={course.slug} courseTitle={course.title} modules={curriculumModules} />
    </header>
    <section id="learn" className="mt-8 scroll-mt-24"><div className="mb-5"><h2 className="text-2xl font-semibold text-text">Course curriculum</h2><p className="mt-2 text-sm text-muted">Filter modules, choose a view, and open any module on its dedicated page.</p></div>{course.status === "curriculum_pending" && <p className="mb-5 border-l-2 border-warning px-4 py-2 text-sm text-warning">The reviewed curriculum is still being authored.</p>}<CourseCurriculum courseSlug={course.slug} modules={curriculumModules} /></section>
    <CourseExamples courseSlug={course.slug} examples={examples} />
    <SyntaxReferenceLibrary courseSlug={course.slug} items={getStaticSyntaxIndex(course.slug)} compact />
  </main>;
}
