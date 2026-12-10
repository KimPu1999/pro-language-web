"use client";

import Link from "next/link";
import { ArrowRight, FileCode, Grid2X2, List, Search, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { ProgrammingExample } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

type Level = "all" | ProgrammingExample["level"];
type View = "grid" | "list" | "table";

const levels: Level[] = ["all", "beginner", "intermediate", "advanced", "professional"];
const levelLabel = (level: string) => level.charAt(0).toUpperCase() + level.slice(1);
const text = (value: { en: string; my?: string } | null | undefined, locale: "en" | "my") => locale === "my" && value?.my?.trim() ? value.my : value?.en ?? "";

function StatusPill({ example }: { example: ProgrammingExample }) {
  const label = example.execution_mode === "conceptual" ? "Conceptual" : example.verification_status === "unverified" ? "Manual check" : example.verification_status;
  return <span className="rounded-full bg-surface-secondary px-2.5 py-1 text-xs text-muted">{label}</span>;
}

function ExampleCard({ courseSlug, example }: { courseSlug: string; example: ProgrammingExample }) {
  const { locale } = useI18n();
  return <Link href={`/courses/${courseSlug}/examples/${example.slug}`} className="group flex min-h-48 flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-hover hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
    <div className="flex items-start justify-between gap-3"><span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-accent"><FileCode size={15} aria-hidden="true" />Example {example.order}</span><StatusPill example={example} /></div>
    <h3 className="mt-4 text-lg font-semibold text-text group-hover:text-accent">{text(example.title, locale)}</h3>
    <p className="mt-2 line-clamp-3 text-sm leading-6 text-paragraph">{text(example.objective, locale)}</p>
    <div className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-xs text-muted"><span className="rounded-full bg-surface-secondary px-2.5 py-1">{levelLabel(example.level)}</span><span>{example.language}</span><ArrowRight className="ml-auto transition-transform group-hover:translate-x-1" size={16} aria-hidden="true" /></div>
  </Link>;
}

export function CourseExamples({ courseSlug, examples }: { courseSlug: string; examples: ProgrammingExample[] }) {
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Level>("all");
  const [view, setView] = useState<View>("grid");
  const [columns, setColumns] = useState<2 | 3>(3);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return examples.filter(example => {
      const searchable = `${text(example.title, locale)} ${text(example.objective, locale)} ${text(example.description, locale)} ${example.language} ${example.lesson_slug ?? ""}`.toLowerCase();
      return (level === "all" || example.level === level) && (!needle || searchable.includes(needle));
    });
  }, [examples, level, locale, query]);

  return <section id="examples" className="mt-10 scroll-mt-24" aria-labelledby="course-examples-title">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-accent">Practical library</p><h2 id="course-examples-title" className="mt-2 text-2xl font-semibold text-text">Course examples</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-muted">Standalone practice scenarios anchored to the published lessons. Each record explains the objective, expected behavior, and how to verify it.</p></div>
      <Link href={`/courses/${courseSlug}/examples`} className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Open examples library <ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-row sm:flex-wrap sm:items-center">
      <label className="relative min-w-0 flex-1 sm:min-w-64"><span className="sr-only">Search course examples</span><Search size={16} className="pointer-events-none absolute left-3 top-3 text-muted" aria-hidden="true" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search examples" className="h-10 w-full rounded-lg border border-line bg-background pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-line-active focus:outline-none focus:ring-2 focus:ring-focus" /></label>
      <label className="text-sm text-muted"><span className="sr-only">Filter by level</span><select value={level} onChange={event => setLevel(event.target.value as Level)} className="h-10 rounded-lg border border-line bg-background px-3 text-sm text-text focus:border-line-active focus:outline-none focus:ring-2 focus:ring-focus">{levels.map(item => <option key={item} value={item}>{item === "all" ? "All levels" : levelLabel(item)}</option>)}</select></label>
      <div className="flex items-center gap-1" role="group" aria-label="Example view"><button type="button" onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"} className={`rounded-lg p-2 ${view === "grid" ? "bg-surface-selected text-text" : "text-muted hover:bg-surface-hover"}`}><Grid2X2 size={17} aria-hidden="true" /></button><button type="button" onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"} className={`rounded-lg p-2 ${view === "list" ? "bg-surface-selected text-text" : "text-muted hover:bg-surface-hover"}`}><List size={17} aria-hidden="true" /></button><button type="button" onClick={() => setView("table")} aria-label="Table view" aria-pressed={view === "table"} className={`rounded-lg p-2 ${view === "table" ? "bg-surface-selected text-text" : "text-muted hover:bg-surface-hover"}`}><Table2 size={17} aria-hidden="true" /></button></div>
      {view === "grid" && <label className="text-sm text-muted"><span className="sr-only">Grid columns</span><select value={columns} onChange={event => setColumns(Number(event.target.value) as 2 | 3)} className="h-10 rounded-lg border border-line bg-background px-3 text-sm text-text focus:border-line-active focus:outline-none focus:ring-2 focus:ring-focus"><option value={2}>2 columns</option><option value={3}>3 columns</option></select></label>}
    </div>
    <p className="mt-3 text-xs text-muted" aria-live="polite">Showing {filtered.length} of {examples.length} examples</p>
    {filtered.length === 0 ? <div className="mt-5 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">No examples match this search.</div> : view === "grid" ? <div className={`mt-5 grid gap-4 ${columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3"}`}>{filtered.map(example => <ExampleCard key={example.id} courseSlug={courseSlug} example={example} />)}</div> : view === "list" ? <div className="mt-5 space-y-3">{filtered.map(example => <ExampleCard key={example.id} courseSlug={courseSlug} example={example} />)}</div> : <div className="mt-5 overflow-x-auto rounded-2xl border border-line"><table className="min-w-[760px] w-full text-left text-sm"><caption className="sr-only">Course examples</caption><thead className="bg-surface-secondary text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Example</th><th className="px-4 py-3">Level</th><th className="px-4 py-3">Language</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"><span className="sr-only">Open</span></th></tr></thead><tbody>{filtered.map(example => <tr key={example.id} className="border-t border-line"><td className="px-4 py-4"><Link className="font-semibold text-text hover:text-accent" href={`/courses/${courseSlug}/examples/${example.slug}`}>{text(example.title, locale)}</Link><p className="mt-1 max-w-xl text-xs text-muted">{text(example.objective, locale)}</p></td><td className="px-4 py-4 text-muted">{levelLabel(example.level)}</td><td className="px-4 py-4 font-mono text-xs text-accent">{example.language}</td><td className="px-4 py-4"><StatusPill example={example} /></td><td className="px-4 py-4 text-right"><ArrowRight size={16} className="ml-auto text-muted" aria-hidden="true" /></td></tr>)}</tbody></table></div>}
  </section>;
}
