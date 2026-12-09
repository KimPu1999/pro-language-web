import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Clock, BookOpen as Layers3 } from "lucide-react";
import { getStaticCourseDetail } from "@/lib/static-course-content";
import { StartLearningButton } from "@/components/start-learning-button";
import { SyntaxReferenceSection } from "@/components/syntax-reference-section";
import { TechnologyNavigation } from "@/components/technology-navigation";

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  const lessons = course.modules.flatMap(module => module.lessons);
  const examples = lessons.reduce((total, lesson) => total + lesson.code_examples.length, 0);
  const reportHref = `/contact?type=Course%20error&course=${encodeURIComponent(course.title)}&url=${encodeURIComponent(`/courses/${course.slug}`)}`;

  return <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8">
    <TechnologyNavigation currentSlug={course.slug}/>
    <Link className="mt-7 inline-block text-sm text-indigo-300 hover:text-white" href="/courses">← All courses</Link>
    <header className="mt-5 max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">{course.language.name} · {course.level}</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{course.title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">{course.description}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500"><span><Layers3 className="mr-1.5 inline" size={15}/>{course.modules.length} modules</span><span><BookOpen className="mr-1.5 inline" size={15}/>{lessons.length} lessons</span><span><Clock className="mr-1.5 inline" size={15}/>{course.duration_minutes ? `${Math.max(1, Math.round(course.duration_minutes / 60))} hours` : "Self-paced"}</span><span>{examples} code examples</span></div>
      <div className="mt-6 flex flex-wrap items-center gap-3"><StartLearningButton courseSlug={course.slug} lessonSlug={lessons[0]?.slug ?? ""}/><Link href={reportHref} className="rounded-md border border-line px-4 py-2 text-sm text-paragraph hover:border-accent hover:text-text">Report a course issue</Link></div>
    </header>
    <nav className="mt-10 flex gap-5 border-b border-line/70 text-sm" aria-label="Course sections"><a className="border-b-2 border-indigo-400 pb-3 font-medium text-white" href="#learn">Learn</a><a className="pb-3 text-slate-400 hover:text-white" href="#syntax-reference">Syntax</a></nav>
    <section id="learn" className="mt-8 max-w-4xl scroll-mt-24"><div className="mb-6"><h2 className="text-2xl font-semibold">Course curriculum</h2><p className="mt-2 text-sm text-slate-500">Choose a module to see its lessons, or start learning now.</p></div>{course.status === "curriculum_pending" && <p className="mb-5 border-l-2 border-amber-400 px-4 py-2 text-sm text-amber-200">The reviewed curriculum is still being authored.</p>}<div className="divide-y divide-line/70 border-y border-line/70">{course.modules.map(module => <details key={module.id} open={module.order_index === 1} className="py-4"><summary className="cursor-pointer list-none font-medium text-slate-200"><Link href={`/courses/${course.slug}/modules/${module.slug}`} className="mr-2 text-indigo-300 hover:text-white">Module {module.order_index}</Link>{module.title}<span className="float-right text-xs font-normal text-slate-500">{module.lessons.length} lessons</span></summary><div className="mt-3 space-y-1 pl-8">{module.lessons.map(lesson => <Link key={lesson.id} href={`/courses/${course.slug}/learn/${lesson.slug}`} className="flex items-center justify-between gap-4 rounded-md px-3 py-2.5 text-sm text-slate-400 hover:bg-surface hover:text-white"><span>{lesson.order_index}. {lesson.title}</span><span className="shrink-0 text-xs text-slate-600">{lesson.duration_minutes ?? 30} min</span></Link>)}</div></details>)}{!course.modules.length && <p className="py-6 text-sm text-slate-500">Lessons are not available yet.</p>}</div></section>
    <div className="max-w-5xl"><SyntaxReferenceSection courseSlug={course.slug}/></div>
  </main>;
}
