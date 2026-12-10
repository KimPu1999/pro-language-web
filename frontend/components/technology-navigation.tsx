import Link from "next/link";
import { getStaticCourses } from "@/lib/static-course-catalog";

const shortTechnologyNames: Record<string, string> = {
  aws: "AWS",
  "advanced-java": "Advanced Java",
  algorithms: "Algorithms",
  bootstrap: "Bootstrap",
  "c-programming": "C",
  csharp: "C#",
  "cpp-programming": "C++",
  "ci-cd": "DevOps",
  css: "CSS",
  cybersecurity: "Cybersecurity",
  dart: "Dart",
  "data-analysis": "Data Analysis",
  "data-structures": "Data Structures",
  django: "Django",
  docker: "Docker",
  "express-js": "Express.js",
};

export function TechnologyNavigation({ currentSlug }: { currentSlug: string }) {
  return <nav className="technology-navigation -mx-1 flex min-w-0 gap-1 overflow-x-auto border-b border-line/70 pb-1.5" aria-label="Course technology navigation">{getStaticCourses().slice(0, 16).map(course => <Link key={course.id} href={`/courses/${course.slug}`} aria-current={course.slug === currentSlug ? "page" : undefined} className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium leading-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${course.slug === currentSlug ? "bg-surface-active text-text" : "text-muted hover:bg-surface-hover hover:text-accent"}`}>{shortTechnologyNames[course.slug] || course.technology_name || course.language.name}</Link>)}</nav>;
}
