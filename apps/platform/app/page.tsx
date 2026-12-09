import Link from "next/link";
import { ArrowRight, BookOpen, FolderCode, Sparkles } from "lucide-react";
import { CourseCover } from "@/components/course-cover";
import { getLocalHomepage, localBranding } from "@/lib/local-platform";

export default function Home() {
  const { featuredCourses, projects } = getLocalHomepage();
  return <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
    <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-7 shadow-panel sm:p-12">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[.2em] text-primary"><Sparkles size={16} aria-hidden="true" /> {localBranding.website_name}</p>
      <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">Learn to code. Build real projects.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{localBranding.tagline} Published course content is available without an account or backend service.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/courses" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary-hover"><BookOpen size={18} /> Explore courses <ArrowRight size={16} /></Link><Link href="/projects" className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 font-semibold transition hover:bg-surface-hover"><FolderCode size={18} /> Build projects</Link></div>
    </section>
    <ContentGrid title="Published courses" href="/courses" items={featuredCourses.map(course => ({ id: course.id, title: course.display_title || course.title, description: course.short_description, href: `/courses/${course.slug}`, image: course.thumbnail, meta: course.level }))} course />
    <ContentGrid title="Curriculum projects" href="/projects" items={projects.map(project => ({ id: project.id, title: project.title, description: project.description, href: project.href, meta: project.difficulty }))} />
  </main>;
}

function ContentGrid({ title, href, items, course = false }: { title: string; href: string; items: Array<{ id: string; title: string; description?: string; href: string; image?: string | null; meta?: string }>; course?: boolean }) {
  return <section className="mt-16" aria-labelledby={`${title}-heading`}><div className="flex items-end justify-between gap-4"><div><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[.16em] text-primary"><Sparkles size={16} aria-hidden="true" /> CodeMaster Academy</p><h2 id={`${title}-heading`} className="mt-2 text-2xl font-semibold">{title}</h2></div><Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">View all <ArrowRight size={14} /></Link></div><div className="mt-5 grid gap-4 md:grid-cols-3">{items.slice(0, 6).map(item => <Link key={item.id} href={item.href} className="group overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:border-primary">{course && <CourseCover src={item.image} title={item.title} />}<div className="p-5"><div className="flex items-start justify-between gap-3"><p className="font-semibold group-hover:text-primary">{item.title}</p>{item.meta && <span className="shrink-0 text-xs capitalize text-muted">{item.meta}</span>}</div><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{item.description || "Explore this published learning resource."}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">Open <ArrowRight size={14} /></span></div></Link>)}</div></section>;
}
