"use client";

import Link from "next/link";
import { Check, Clock3, Search as SearchIcon, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { loadLearningState } from "@/lib/learning/storage";
import type { LearningState } from "@/lib/learning/types";
import type { StaticSearchEntry } from "@/lib/static-content/types";

const card = "rounded-2xl border border-line bg-surface";
const types = ["all", "course", "module", "lesson", "code-example", "exercise", "quiz", "project", "algorithm", "bookmark", "note"] as const;
const labelFor = (value: string) => value === "code-example" ? "Code example" : value.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
function escapeRegExp(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(query.trim())})`, "ig"));
  return <>{parts.map((part, index) => part.toLowerCase() === query.trim().toLowerCase() ? <mark key={index} className="rounded bg-primary/20 px-0.5 text-foreground">{part}</mark> : <span key={index}>{part}</span>)}</>;
}

export function GlobalSearch() {
  const [index, setIndex] = useState<StaticSearchEntry[]>([]);
  const [indexStatus, setIndexStatus] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof types)[number]>("all");
  const [course, setCourse] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [selected, setSelected] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [localState, setLocalState] = useState<LearningState | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/search-index.json", { signal: controller.signal, cache: "force-cache" })
      .then((response) => { if (!response.ok) throw new Error("Search index unavailable"); return response.json() as Promise<{ entries?: StaticSearchEntry[] }>; })
      .then((value) => { setIndex(Array.isArray(value.entries) ? value.entries : []); setIndexStatus("ready"); })
      .catch((error) => { if (error?.name !== "AbortError") setIndexStatus("error"); });
    return () => controller.abort();
  }, []);
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem("codemaster-search-history") || "[]")); } catch { setRecent([]); } setLocalState(loadLearningState()); }, []);

  const localEntries = useMemo<StaticSearchEntry[]>(() => {
    if (!localState) return [];
    return [
      ...localState.bookmarks.map((item) => ({ id: `bookmark:${item.id}`, type: "bookmark" as const, title: item.title, excerpt: `Bookmarked ${item.contentType}`, href: item.href, courseSlug: item.courseSlug, offline: true })),
      ...localState.notes.map((item) => ({ id: `note:${item.id}`, type: "note" as const, title: item.title, excerpt: item.content, href: "/notes", offline: true })),
    ];
  }, [localState]);
  const allEntries = useMemo(() => [...index, ...localEntries], [index, localEntries]);
  const courses = useMemo(() => [...new Set(index.map((item) => item.courseSlug).filter((value): value is string => Boolean(value)))].sort(), [index]);
  const difficulties = useMemo(() => [...new Set(index.map((item) => item.difficulty).filter((value): value is string => Boolean(value)))].sort(), [index]);
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return allEntries.filter((item) => (type === "all" || item.type === type) && (!course || item.courseSlug === course) && (!difficulty || item.difficulty === difficulty) && (!offlineOnly || item.offline) && `${item.title} ${item.titleMm || ""} ${item.excerpt} ${item.courseSlug || ""}`.toLowerCase().includes(needle)).slice(0, 80);
  }, [allEntries, course, difficulty, offlineOnly, query, type]);

  function submitSearch(value = query) {
    const next = value.trim();
    if (!next) return;
    setRecent((current) => { const merged = [next, ...current.filter((item) => item.toLowerCase() !== next.toLowerCase())].slice(0, 8); try { localStorage.setItem("codemaster-search-history", JSON.stringify(merged)); } catch {} return merged; });
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") { event.preventDefault(); setSelected((value) => Math.min(value + 1, Math.max(0, results.length - 1))); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setSelected((value) => Math.max(0, value - 1)); }
    else if (event.key === "Enter") { submitSearch(); const target = results[selected]; if (target) window.location.href = target.href; }
    else if (event.key === "Escape") setQuery("");
  }
  useEffect(() => { setSelected(0); }, [query, type, course, difficulty, offlineOnly]);
  useEffect(() => { resultsRef.current?.querySelector(`[data-result-index="${selected}"]`)?.scrollIntoView({ block: "nearest" }); }, [selected]);
  const clearHistory = () => { try { localStorage.removeItem("codemaster-search-history"); } catch {} setRecent([]); };

  return <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
    <div className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Local search</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Search the academy</h1><p className="mt-3 leading-7 text-muted">Search published courses, lessons, examples, exercises, quizzes, projects, algorithms, bookmarks, and notes. Nothing is sent to a remote search service.</p></div>
    <div className={`${card} mt-8 p-4`}><label className="relative block"><SearchIcon size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={handleKeyDown} onBlur={() => submitSearch()} placeholder="Search courses, lessons, or code…" aria-label="Search the academy" aria-controls="search-results" className="h-12 w-full rounded-xl border border-line bg-ink pl-10 pr-10 text-sm outline-none focus:border-primary" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"><X size={17} /></button>}</label><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4"><select value={type} onChange={(event) => setType(event.target.value as (typeof types)[number])} aria-label="Filter search by content type" className="h-10 rounded-xl border border-line bg-ink px-3 text-sm">{types.map((item) => <option key={item} value={item}>{item === "all" ? "All content" : labelFor(item)}</option>)}</select><select value={course} onChange={(event) => setCourse(event.target.value)} aria-label="Filter search by course" className="h-10 rounded-xl border border-line bg-ink px-3 text-sm"><option value="">All courses</option>{courses.map((item) => <option key={item}>{item}</option>)}</select><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} aria-label="Filter search by difficulty" className="h-10 rounded-xl border border-line bg-ink px-3 text-sm"><option value="">All levels</option>{difficulties.map((item) => <option key={item}>{item}</option>)}</select><label className="flex h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm text-muted"><input type="checkbox" checked={offlineOnly} onChange={(event) => setOfflineOnly(event.target.checked)} /> Offline ready</label></div></div>
    {indexStatus !== "ready" && <p className="mt-4 rounded-xl border border-line bg-surface p-4 text-sm text-muted" role="status">{indexStatus === "loading" ? "Loading the local search index…" : <>The local search index is unavailable. <Link href="/courses" className="text-primary underline">Open courses</Link>.</>}</p>}
    {!query && recent.length > 0 && <section className="mt-6" aria-labelledby="recent-searches"><div className="flex items-center justify-between"><h2 id="recent-searches" className="font-semibold">Recent searches</h2><button type="button" onClick={clearHistory} className="text-sm text-primary">Clear history</button></div><div className="mt-3 flex flex-wrap gap-2">{recent.map((item) => <button key={item} type="button" onClick={() => { setQuery(item); submitSearch(item); }} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:border-primary hover:text-foreground"><Clock3 size={14} />{item}</button>)}</div></section>}
    {query && indexStatus === "ready" && <section id="search-results" ref={resultsRef} className="mt-8" aria-live="polite"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{results.length} result{results.length === 1 ? "" : "s"}</h2><p className="text-xs text-muted">Use ↑ ↓ and Enter to open</p></div>{results.length ? <div className="mt-4 grid gap-3">{results.map((item, index) => <Link key={item.id} data-result-index={index} href={item.href} onClick={() => submitSearch()} className={`block rounded-2xl border p-5 outline-none transition hover:border-primary focus-visible:ring-2 focus-visible:ring-primary ${index === selected ? "border-primary bg-primary/5" : "border-line bg-surface"}`}><div className="flex flex-wrap items-center gap-2 text-xs text-muted"><span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{labelFor(item.type)}</span>{item.courseSlug && <span>{item.courseSlug}</span>}{item.difficulty && <span className="capitalize">· {item.difficulty}</span>}{item.offline && <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300"><Check size={13} /> offline</span>}</div><h3 className="mt-3 font-semibold"><Highlight text={item.title} query={query} /></h3>{item.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted"><Highlight text={item.excerpt} query={query} /></p>}</Link>)}</div> : <div className={`${card} mt-4 p-8 text-center`}><h3 className="font-semibold">No results found</h3><p className="mt-2 text-sm text-muted">Try another keyword or clear one of the filters.</p></div>}</section>}
  </main>;
}
