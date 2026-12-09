"use client";

import { Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { CurriculumCoverage } from "@/lib/admin/coverage";

const panel = "rounded-2xl border border-line bg-surface";

export function CurriculumCoverage({ report }: { report: CurriculumCoverage }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const categories = [...new Set(report.courses.map((course) => course.category))].sort();
  const filtered = useMemo(() => report.courses.filter((course) => (!category || course.category === category) && (!status || course.status === status) && (!query || `${course.title} ${course.slug} ${course.category}`.toLowerCase().includes(query.toLowerCase()))), [category, query, report.courses, status]);
  function download() {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "codemaster-curriculum-coverage.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  return <section>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {[["Courses", `${report.presentCourses}/${report.approvedCourses}`], ["Modules", report.totals.modules], ["Lessons", report.totals.lessons], ["Examples", report.totals.examples], ["Projects", report.totals.projects]].map(([label, value]) => <div className={`${panel} p-4`} key={String(label)}><p className="text-xs text-muted">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>)}
    </div>
    <div className={`${panel} mt-6 p-4`}><div className="flex flex-wrap gap-3"><label className="relative min-w-60 flex-1"><Search size={16} className="absolute left-3 top-3 text-muted" /><span className="sr-only">Search curriculum</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search course, slug, or category" className="h-10 w-full rounded-xl border border-line bg-ink pl-9 pr-3 text-sm" /></label><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-xl border border-line bg-ink px-3 text-sm" aria-label="Filter category"><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-line bg-ink px-3 text-sm" aria-label="Filter coverage status"><option value="">All coverage</option><option value="complete">Complete</option><option value="partial">Partial</option></select><button type="button" onClick={download} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-white"><Download size={15} /> Export</button></div></div>
    <div className={`${panel} mt-6 overflow-x-auto`}><table className="min-w-full text-left text-sm"><thead className="border-b border-line text-xs text-muted"><tr><th className="px-4 py-3">Course</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Modules</th><th className="px-4 py-3">Lessons</th><th className="px-4 py-3">Examples</th><th className="px-4 py-3">Exercises</th><th className="px-4 py-3">Coverage</th></tr></thead><tbody>{filtered.map((course) => <tr key={course.slug} className="border-b border-line last:border-0"><td className="px-4 py-4"><p className="font-medium">{course.title}</p><p className="mt-1 text-xs text-muted">{course.slug}</p></td><td className="px-4 py-4 text-muted">{course.category}</td><td className="px-4 py-4 text-muted">{course.modules}</td><td className="px-4 py-4 text-muted">{course.lessons}</td><td className="px-4 py-4 text-muted">{course.examples}</td><td className="px-4 py-4 text-muted">{course.exercises}</td><td className="px-4 py-4"><span className={course.status === "complete" ? "text-emerald-600" : "text-amber-600"}>{course.status}</span><span className="ml-2 text-xs text-muted">{Math.round(course.sectionCoverage * 100)}%</span></td></tr>)}</tbody></table>{!filtered.length && <p className="p-8 text-center text-sm text-muted">No courses match the filters.</p>}</div>
    {report.missingCourses.length > 0 && <div className={`${panel} mt-6 p-5`}><h2 className="font-semibold">Missing approved catalog entries</h2><p className="mt-2 text-sm leading-6 text-muted">These are tracked gaps from the explicit Phase 12 manifest; they are not fabricated content.</p><p className="mt-3 text-sm text-amber-700 dark:text-amber-200">{report.missingCourses.join(", ")}</p></div>}
    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(report.sectionCoverage).map(([name, item]) => <div className={`${panel} p-4`} key={name}><p className="text-xs capitalize text-muted">{name}</p><p className="mt-2 font-semibold">{Math.round(item.ratio * 100)}%</p><p className="mt-1 text-xs text-muted">{item.present}/{item.total} lessons</p></div>)}</div>
  </section>;
}
