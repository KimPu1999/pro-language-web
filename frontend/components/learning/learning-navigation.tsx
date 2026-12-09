"use client";

import { ArrowDown, ArrowUp, Check, CircleCheck, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { CourseLearning, CourseProgress, LearningModule, LessonSummary } from "@/lib/types";
import { api } from "@/lib/api";
import { ModuleIcon, LessonIcon } from "@/components/curriculum-icons";
import { useI18n } from "@/lib/i18n";

type SelectorKind = "module" | "lesson";
type OpenSelector = SelectorKind | null;
type SelectorOption = { id: string; label: string; secondary?: string; searchText?: string; icon: ReactNode; completed: boolean; current: boolean };

function normalize(value: string) {
  return value.toLocaleLowerCase().normalize("NFKC").trim();
}

function progressLesson(progress: CourseProgress | null, id: string) {
  return progress?.lessons.find(item => item.lesson_id === id);
}

function moduleProgress(progress: CourseProgress | null, module: LearningModule) {
  if (!progress) return null;
  const apiModule = progress.modules.find(item => item.module_id === module.id);
  const completed = apiModule?.completed_lessons ?? module.lessons.filter(lesson => progressLesson(progress, lesson.id)?.completed).length;
  return { completed, percent: apiModule?.progress_percent ?? (module.lessons.length ? completed / module.lessons.length * 100 : 0) };
}

function SearchableSelector({ kind, label, selectedLabel, options, open, onToggle, onSelect, disabled = false }: { kind: SelectorKind; label: string; selectedLabel: string; options: SelectorOption[]; open: boolean; onToggle: () => void; onSelect: (id: string) => void; disabled?: boolean }) {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [above, setAbove] = useState(false);
  const filtered = useMemo(() => {
    const needle = normalize(query);
    return options.filter(option => !needle || normalize(`${option.label} ${option.secondary ?? ""} ${option.searchText ?? ""}`).includes(needle));
  }, [options, query]);

  const closeAndRestoreFocus = useCallback(() => {
    onToggle();
    window.requestAnimationFrame(() => buttonRef.current?.focus());
  }, [onToggle]);

  function moveActive(next: number) {
    if (!filtered.length) return;
    const index = (next + filtered.length) % filtered.length;
    setActiveIndex(index);
    window.requestAnimationFrame(() => optionRefs.current[filtered[index].id]?.focus());
  }

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const currentIndex = Math.max(0, options.findIndex(option => option.current));
    setActiveIndex(currentIndex);
    const rect = buttonRef.current?.getBoundingClientRect();
    setAbove(Boolean(rect && rect.bottom + 360 > window.innerHeight && rect.top > 360));
    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus();
      const current = options[currentIndex];
      if (current) optionRefs.current[current.id]?.scrollIntoView({ block: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, options]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node)) closeAndRestoreFocus(); };
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); closeAndRestoreFocus(); } };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => { document.removeEventListener("mousedown", handlePointerDown); document.removeEventListener("keydown", handleKeyDown); };
  }, [closeAndRestoreFocus, open]);

  return <div ref={rootRef} className="relative min-w-0">
    <button ref={buttonRef} type="button" role="combobox" aria-label={kind === "module" ? "Current module" : "Current lesson"} disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${kind}-selector-menu`} onClick={onToggle} className="flex min-h-11 w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-line-hover hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-60">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-secondary text-accent">{options.find(option => option.current)?.icon}</span>
      <span className="min-w-0 flex-1"><span className="block text-[10px] font-semibold uppercase tracking-[.15em] text-muted">{label}</span><span className="mt-0.5 block break-words text-sm font-semibold leading-5 text-text">{selectedLabel}</span></span>
      {open ? <ArrowUp size={17} className="shrink-0 text-muted" aria-hidden="true" /> : <ArrowDown size={17} className="shrink-0 text-muted" aria-hidden="true" />}
    </button>
    {open && <div id={`${kind}-selector-menu`} role="listbox" aria-label={label} className={`absolute z-50 mt-2 w-full min-w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-2 shadow-lg ${above ? "bottom-full mb-2 mt-0" : "top-full"}`}>
      <div className="relative"><Search size={15} className="pointer-events-none absolute left-3 top-3 text-muted" aria-hidden="true" /><input ref={searchRef} value={query} onChange={event => { setQuery(event.target.value); setActiveIndex(0); }} onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); moveActive(activeIndex); } else if (event.key === "Escape") { event.preventDefault(); closeAndRestoreFocus(); } }} placeholder={kind === "module" ? t("searchModules") : t("searchLessons")} aria-label={kind === "module" ? t("searchModules") : t("searchLessons")} className="h-10 w-full rounded-md border border-line bg-background pl-9 pr-9 text-sm text-text outline-none placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus/30" />{query && <button type="button" aria-label={t("clearSearch")} onClick={() => setQuery("")} className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded text-muted hover:bg-surface-hover hover:text-text"><X size={14} aria-hidden="true" /></button>}</div>
      <div className="mt-2 max-h-[min(22rem,calc(100vh-12rem))] overflow-y-auto pr-0.5" onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); moveActive(activeIndex + 1); } else if (event.key === "ArrowUp") { event.preventDefault(); moveActive(activeIndex - 1); } else if (event.key === "Home") { event.preventDefault(); moveActive(0); } else if (event.key === "End") { event.preventDefault(); moveActive(filtered.length - 1); } else if (event.key === "Escape") { event.preventDefault(); closeAndRestoreFocus(); } }}>
        {filtered.length ? filtered.map((option, index) => <button ref={element => { optionRefs.current[option.id] = element; }} id={`${kind}-option-${option.id}`} key={option.id} type="button" role="option" aria-selected={option.current} data-state={option.current ? "current" : undefined} tabIndex={index === activeIndex ? 0 : -1} onFocus={() => setActiveIndex(index)} onClick={() => { onSelect(option.id); setQuery(""); }} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${option.current ? "bg-surface-selected text-text" : "text-paragraph hover:bg-surface-hover hover:text-text"}`}>
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${option.completed ? "bg-success-surface text-success" : "bg-surface-secondary text-accent"}`}>{option.completed ? <CircleCheck size={16} aria-hidden="true" /> : option.icon}</span><span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium leading-5">{option.label}</span>{option.secondary && <span className="mt-0.5 block break-words text-xs text-muted">{option.secondary}</span>}</span>{option.current && <Check size={16} className="shrink-0 text-accent" aria-label={t("currentSelection")} />}
        </button>) : <p className="px-3 py-5 text-center text-sm text-muted">{kind === "module" ? t("noMatchingModules") : t("noMatchingLessons")}</p>}
      </div>
    </div>}
  </div>;
}

function moduleSavedLesson(progress: CourseProgress | null, module: LearningModule): LessonSummary | null {
  const visited = module.lessons.map(lesson => ({ lesson, visitedAt: progressLesson(progress, lesson.id)?.last_visited_at })).filter(item => item.visitedAt).sort((left, right) => String(right.visitedAt).localeCompare(String(left.visitedAt)));
  return visited[0]?.lesson ?? module.lessons[0] ?? null;
}

export function LearningNavigation({ courseSlug, course, currentModuleId, currentLessonId, mode = "lesson" }: { courseSlug: string; course: CourseLearning; currentModuleId: string; currentLessonId?: string; mode?: "lesson" | "module" }) {
  const router = useRouter();
  const { localized, t } = useI18n();
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [openSelector, setOpenSelector] = useState<OpenSelector>(null);
  const currentModule = course.modules.find(module => module.id === currentModuleId) ?? course.modules[0];
  const currentLesson = currentModule?.lessons.find(lesson => lesson.id === currentLessonId);
  const moduleOptions = useMemo<SelectorOption[]>(() => course.modules.map(module => {
    const stats = moduleProgress(progress, module);
    const completed = Boolean(stats && module.lessons.length > 0 && stats.completed >= module.lessons.length);
    const status = stats ? `${stats.completed}/${module.lessons.length} ${t("lessons")}` : `${module.lessons.length} ${t("lessons")}`;
    return { id: module.id, label: localized(module.title, module.title_mm), secondary: `${status}${stats ? ` · ${Math.round(stats.percent)}%` : ""}`, searchText: `${module.title} ${module.title_mm ?? ""} ${module.description ?? ""} ${module.description_mm ?? ""} ${module.learning_objectives ?? ""} ${module.learning_objectives_mm ?? ""}`, icon: <ModuleIcon title={module.title} size={17} />, completed, current: module.id === currentModule?.id };
  }), [course.modules, currentModule?.id, localized, progress, t]);
  const lessonOptions = useMemo<SelectorOption[]>(() => (currentModule?.lessons ?? []).map(lesson => {
    const status = progressLesson(progress, lesson.id);
    return { id: lesson.id, label: lesson.title, secondary: `${t("lesson")} ${lesson.order_index} · ${lesson.duration_minutes ?? 30} min`, icon: <LessonIcon title={lesson.title} completed={Boolean(status?.completed)} size={16} />, completed: Boolean(status?.completed), current: lesson.id === currentLessonId };
  }), [currentLessonId, currentModule?.lessons, progress, t]);
  useEffect(() => { let active = true; api.courseProgress(courseSlug).then(value => { if (active) setProgress(value); }).catch(() => { if (active) setProgress(null); }); return () => { active = false; }; }, [courseSlug]);

  function navigateModule(moduleId: string) {
    const selectedModule = course.modules.find(item => item.id === moduleId);
    if (!selectedModule?.slug) return;
    setOpenSelector(null);
    if (mode === "module") { router.push(`/courses/${courseSlug}/modules/${selectedModule.slug}`); return; }
    const target = moduleSavedLesson(progress, selectedModule);
    router.push(target ? `/courses/${courseSlug}/learn/${target.slug}` : `/courses/${courseSlug}/modules/${selectedModule.slug}`);
  }

  function navigateLesson(lessonId: string) {
    const lesson = currentModule?.lessons.find(item => item.id === lessonId);
    if (!lesson) return;
    setOpenSelector(null);
    router.push(`/courses/${courseSlug}/learn/${lesson.slug}`);
  }

  return <section aria-label={t("learningNavigation")} data-testid="learning-navigation" className="relative z-30 mt-6 rounded-xl border border-line bg-surface/90 p-3 backdrop-blur-sm sm:p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-semibold text-accent">{course.title}</p><p className="mt-0.5 text-[11px] text-muted">{t("chooseModuleOrLesson")}</p></div>{progress && <div className="flex shrink-0 items-center gap-2 text-xs text-muted"><span>{progress.completed_lessons}/{progress.total_lessons} {t("lessons")}</span><span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-secondary"><span className="block h-full rounded-full bg-success" style={{ width: `${Math.min(100, Math.max(0, progress.progress_percent))}%` }} /></span></div>}</div>
    <div className="mt-3 grid gap-2 sm:grid-cols-2"><SearchableSelector kind="module" label={t("module")} selectedLabel={currentModule ? `${currentModule.order_index}. ${localized(currentModule.title, currentModule.title_mm)}` : t("noModule")} options={moduleOptions} open={openSelector === "module"} onToggle={() => setOpenSelector(openSelector === "module" ? null : "module")} onSelect={navigateModule} disabled={!course.modules.length} /><SearchableSelector kind="lesson" label={t("lesson")} selectedLabel={currentLesson ? `${currentLesson.order_index}. ${currentLesson.title}` : t("noLessonsInModule")} options={lessonOptions} open={openSelector === "lesson"} onToggle={() => setOpenSelector(openSelector === "lesson" ? null : "lesson")} onSelect={navigateLesson} disabled={!lessonOptions.length} /></div>
  </section>;
}
