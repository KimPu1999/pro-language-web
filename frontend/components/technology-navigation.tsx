import Link from "next/link";
import { getStaticCourses } from "@/lib/static-course-catalog";

export function TechnologyNavigation({ currentSlug }: { currentSlug: string }) {
  return <nav className="-mx-1 flex min-w-0 h-8 gap-1 overflow-x-auto border-b border-line/70 pb-2" aria-label="Course technology navigation">{getStaticCourses().slice(0, 16).map(course => <Link key={course.id} href={`/courses/${course.slug}`} aria-current={course.slug === currentSlug ? "page" : undefined} className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium leading-6 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${course.slug === currentSlug ? "bg-surface-active text-text" : "text-muted hover:bg-surface-hover hover:text-accent"}`}>{course.technology_name || course.language.name}</Link>)}</nav>;
}
