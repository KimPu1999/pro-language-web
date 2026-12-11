"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Bookmark, CheckCircle2, ClipboardCheck, Code2, FileCode, ListChecks } from "lucide-react";
import { api, lessonQuizApi } from "@/lib/api";
import type { CourseProgress, Lesson, LessonQuiz, ProgrammingExample, SyntaxReference } from "@/lib/types";
import { csrf } from "@/components/auth-form";
import { LessonContent, CodeSample, parseLessonContent } from "@/components/lesson-content";
import { LessonAppearance } from "@/components/lesson-appearance";
import { LessonNotes } from "@/components/notebook-page";
import { useI18n } from "@/lib/i18n";
import { getLocalLessonState, saveLocalLessonState } from "@/lib/local-learning-progress";

const InteractiveLoading = () => <div className="mt-6 rounded-xl border border-line bg-surface p-5 text-sm text-muted" role="status">Loading practice tools…</div>;
const HtmlPlayground = dynamic(() => import("@/components/html-playground").then(module => module.HtmlPlayground), { ssr: false, loading: InteractiveLoading });
const CssPlayground = dynamic(() => import("@/components/css-playground").then(module => module.CssPlayground), { ssr: false, loading: InteractiveLoading });
const JavascriptPlayground = dynamic(() => import("@/components/javascript-playground").then(module => module.JavascriptPlayground), { ssr: false, loading: InteractiveLoading });
const PythonPlayground = dynamic(() => import("@/components/python-playground").then(module => module.PythonPlayground), { ssr: false, loading: InteractiveLoading });
const JavaPlayground = dynamic(() => import("@/components/java-playground").then(module => module.JavaPlayground), { ssr: false, loading: InteractiveLoading });
const AdvancedJavaLab = dynamic(() => import("@/components/advanced-java-lab").then(module => module.AdvancedJavaLab), { ssr: false, loading: InteractiveLoading });
const JqueryPlayground = dynamic(() => import("@/components/jquery-playground").then(module => module.JqueryPlayground), { ssr: false, loading: InteractiveLoading });
const BootstrapPlayground = dynamic(() => import("@/components/bootstrap-playground").then(module => module.BootstrapPlayground), { ssr: false, loading: InteractiveLoading });
const TypescriptPlayground = dynamic(() => import("@/components/typescript-playground").then(module => module.TypescriptPlayground), { ssr: false, loading: InteractiveLoading });
const PhpPlayground = dynamic(() => import("@/components/php-playground").then(module => module.PhpPlayground), { ssr: false, loading: InteractiveLoading });
const CsharpPlayground = dynamic(() => import("@/components/csharp-playground").then(module => module.CsharpPlayground), { ssr: false, loading: InteractiveLoading });
const DartPlayground = dynamic(() => import("@/components/dart-playground").then(module => module.DartPlayground), { ssr: false, loading: InteractiveLoading });
const DataAnalysisLab = dynamic(() => import("@/components/data-analysis-lab").then(module => module.DataAnalysisLab), { ssr: false, loading: InteractiveLoading });
const DataStructuresVisualizer = dynamic(() => import("@/components/data-structures-visualizer").then(module => module.DataStructuresVisualizer), { ssr: false, loading: InteractiveLoading });
const AlgorithmsVisualizer = dynamic(() => import("@/components/algorithms-visualizer").then(module => module.AlgorithmsVisualizer), { ssr: false, loading: InteractiveLoading });
const AWSArchitectureExplorer = dynamic(() => import("@/components/aws-architecture-explorer").then(module => module.AWSArchitectureExplorer), { ssr: false, loading: InteractiveLoading });
const CICDPipelineVisualizer = dynamic(() => import("@/components/ci-cd-pipeline-visualizer").then(module => module.CICDPipelineVisualizer), { ssr: false, loading: InteractiveLoading });
const CybersecurityVisualizer = dynamic(() => import("@/components/cybersecurity-visualizer").then(module => module.CybersecurityVisualizer), { ssr: false, loading: InteractiveLoading });

type LessonTab = "learn" | "syntax" | "examples" | "practice" | "quiz";
type TabDefinition = { id: LessonTab; label: string; icon: typeof BookOpen };
const exampleText = (value: { en: string; my?: string } | null | undefined, locale: "en" | "my") => locale === "my" && value?.my?.trim() ? value.my : value?.en ?? "";

function fallbackLessonExamples(lesson: Lesson): ProgrammingExample[] {
  return lesson.code_examples.map((example, index) => ({
    id: example.id,
    slug: `${lesson.slug}-${index + 1}`,
    course_id: "",
    course_slug: "",
    lesson_id: lesson.id,
    lesson_slug: lesson.slug,
    scope: "lesson",
    order: index + 1,
    level: "beginner",
    title: { en: example.title, my: example.title_mm },
    objective: { en: `Read and reason about ${example.title}.`, my: `ဤ ${example.title_mm ?? example.title} နမူနာကို ဖတ်ပြီး အကြောင်းပြချက်ကို လိုက်လံစဉ်းစားပါ။` },
    description: { en: example.description ?? "", my: example.description_mm ?? example.description ?? "" },
    language: example.language,
    filename: example.filename ?? null,
    source_code: example.code,
    expected_behavior: example.description ? { en: example.description, my: example.description_mm ?? example.description } : null,
    explanation: example.description ? [{ en: example.description, my: example.description_mm ?? example.description }] : [],
    key_concepts: [{ en: lesson.title, my: lesson.title_mm }],
    common_mistakes: [],
    best_practices: [],
    practice_task: { en: `Change one input in ${example.title} and compare the result.`, my: `${example.title_mm ?? example.title} ထဲမှ input တစ်ခုကို ပြောင်းပြီး ရလဒ်ကို နှိုင်းယှဉ်ပါ။` },
    solution: null,
    execution_mode: ["html", "css", "javascript"].includes(example.language.toLowerCase()) ? "browser" : "manual",
    verification_status: "unverified",
    source_provenance: "authored",
  }));
}

const practiceSectionNames = ["Practice exercises", "Exercises", "လက်တွေ့လေ့ကျင့်ခန်းများ"];
const syntaxSectionNames = ["Detailed theory and syntax", "Syntax example", "Syntax and theory", "HTML syntax", "CSS syntax", "Syntax နှင့် အသုံးပြုပုံ"];

function LessonTabs({ tabs, active, onChange }: { tabs: TabDefinition[]; active: LessonTab; onChange: (tab: LessonTab) => void }) {
  return <div className="relative z-10 min-w-0 w-full max-w-full border-b border-line bg-background/95 py-1.5 backdrop-blur" role="tablist" aria-label="Lesson sections">
    <div className="w-full min-w-0 overflow-x-auto" data-testid="lesson-tabs"><div className="flex min-w-max gap-1">
      {tabs.map(tab => {
        const Icon = tab.icon;
        return <button key={tab.id} type="button" role="tab" aria-selected={active === tab.id} aria-controls={`lesson-panel-${tab.id}`} tabIndex={active === tab.id ? 0 : -1} onClick={() => onChange(tab.id)} onKeyDown={event => { const index = tabs.findIndex(item => item.id === tab.id); const next = event.key === "ArrowRight" ? tabs[(index + 1) % tabs.length] : event.key === "ArrowLeft" ? tabs[(index - 1 + tabs.length) % tabs.length] : null; if (next) { event.preventDefault(); onChange(next.id); document.getElementById(`lesson-tab-${next.id}`)?.focus(); } }} id={`lesson-tab-${tab.id}`} className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:text-sm ${active === tab.id ? "bg-surface-selected text-text" : "text-muted hover:bg-surface-hover hover:text-text"}`}><Icon size={14} aria-hidden="true" />{tab.label}</button>;
      })}
    </div></div>
  </div>;
}

function OnThisPage({ content }: { content: string }) {
  const headings = useMemo(() => parseLessonContent(content).filter(block => block.kind === "heading"), [content]);
  if (headings.length < 4) return null;
  return <details className="mb-6 rounded-xl border border-line bg-surface-secondary p-3"><summary className="cursor-pointer text-sm font-semibold text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">On this page</summary><nav className="mt-3 grid gap-1 sm:grid-cols-2" aria-label="On this page">{headings.map((heading, index) => { if (heading.kind !== "heading") return null; const id = heading.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); return <a key={`${id}-${index}`} href={`#${id}`} className="rounded-md px-2 py-1.5 text-sm text-paragraph hover:bg-surface-hover hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{heading.text}</a>; })}</nav></details>;
}

function SyntaxPanel({ items, loading }: { items: SyntaxReference[] | null; loading: boolean }) {
  const { locale, localized } = useI18n();
  if (loading) return <div className="rounded-xl border border-line bg-surface p-5 text-sm text-muted" role="status">Loading published syntax references…</div>;
  if (!items?.length) return <div className="rounded-xl border border-line bg-surface p-5 text-sm text-muted">This lesson’s authored syntax guidance is shown above. Related reference entries are available from the course syntax library.</div>;
  return <div className="space-y-8">{items.map(reference => <section key={reference.id} className="border-b border-line pb-8 last:border-0" aria-labelledby={`syntax-${reference.id}`}><p className="text-xs font-semibold uppercase tracking-[.16em] text-accent">{reference.category}</p><h2 id={`syntax-${reference.id}`} className="mt-2 text-2xl font-bold text-text">{localized(reference.title, reference.title_mm)}</h2><p className="mt-3 leading-8 text-paragraph">{localized(reference.description, reference.description_mm)}</p><div className="mt-5 grid gap-4 lg:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-muted">Syntax declaration</p><CodeSample code={reference.basic_syntax} language="text" label="Syntax" showLineNumbers={false} /></div><div className="rounded-xl border border-line bg-surface-secondary p-4"><p className="text-xs font-semibold uppercase tracking-[.14em] text-muted">When to use it</p><p className="mt-3 whitespace-pre-line leading-7 text-paragraph">{localized(reference.when_to_use, reference.when_to_use_mm)}</p></div></div><div className="mt-4 rounded-xl border border-warning/30 bg-warning-surface p-4"><p className="text-xs font-semibold uppercase tracking-[.14em] text-warning">Rules and common mistakes</p><p className="mt-3 whitespace-pre-line leading-7 text-paragraph">{localized(reference.important_notes, reference.important_notes_mm)}</p></div>{reference.examples.length > 0 && <div className="mt-6 space-y-4"><h3 className="text-lg font-semibold text-text">Relevant examples</h3>{reference.examples.slice().sort((a, b) => a.example_number - b.example_number).map(example => <div key={example.id} className="rounded-xl border border-line bg-surface p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-semibold text-text">{example.example_number}. {localized(example.title, example.title_mm)}</h4><span className="rounded-full bg-surface-secondary px-2.5 py-1 text-xs text-accent">{example.language}</span></div><CodeSample code={example.code} language={example.language} filename={example.language} /><p className="mt-3 whitespace-pre-line leading-7 text-paragraph">{localized(example.explanation, example.explanation_mm)}</p>{example.expected_output && <CodeSample code={locale === "my" && example.expected_output_mm ? example.expected_output_mm : example.expected_output} language="text" output label="Expected output" showLineNumbers={false} />}</div>)}</div>}</section>)}</div>;
}

function EmptyTabState({ title, description }: { title: string; description: string }) {
  return <div className="rounded-xl border border-dashed border-line bg-surface/60 p-6 text-sm text-muted"><p className="font-semibold text-text">{title}</p><p className="mt-2 leading-7">{description}</p></div>;
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-label="Lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function LessonReader({ lesson, syntaxReferences: initialSyntaxReferences, courseId, courseSlug }: { lesson: Lesson; syntaxReferences?: SyntaxReference[]; courseId: string; courseSlug: string; courseTitle: string; moduleTitle?: string; modulePosition?: number }) {
  const { locale, t, localized } = useI18n();
  const [activeTab, setActiveTab] = useState<LessonTab>("learn");
  const [exampleIndex, setExampleIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [message, setMessage] = useState("");
  const [quiz, setQuiz] = useState<LessonQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; feedback: { question_id: string; correct: boolean; explanation: string }[] } | null>(null);
  const [quizLoading, setQuizLoading] = useState(true);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [syntaxReferences] = useState<SyntaxReference[] | null>(initialSyntaxReferences ?? []);
  const [showEnglishFallback, setShowEnglishFallback] = useState(false);
  const lessonExamples = lesson.programming_examples?.length ? lesson.programming_examples : fallbackLessonExamples(lesson);
  const example = lessonExamples[exampleIndex];
  const hasBurmese = Boolean(lesson.content_mm?.trim());
  const translationStatus = lesson.translation_status ?? (hasBurmese && lesson.content_mm!.length < lesson.content_en.length * 0.8 ? "partial" : hasBurmese ? "available" : "missing");
  const incompleteBurmese = locale === "my" && translationStatus !== "available";
  const lessonContent = locale === "my" && !showEnglishFallback
    ? (hasBurmese ? lesson.content_mm ?? "" : lesson.content_en)
    : localized(lesson.content_en, null);
  const visitedLesson = useRef<string | null>(null);
  const authoredBlocks = useMemo(() => parseLessonContent(lessonContent), [lessonContent]);
  const sectionNames = useMemo(() => new Set(authoredBlocks.map(block => block.section)), [authoredBlocks]);
  const hasSyntaxContent = syntaxSectionNames.some(section => sectionNames.has(section)) || /\bsyntax\b/i.test(lessonContent);
  const hasPracticeContent = practiceSectionNames.some(section => sectionNames.has(section));
  const hasInteractivePractice = ["html", "css", "javascript", "python", "java", "advanced-java", "jquery", "bootstrap", "typescript", "php", "csharp", "dart", "data-analysis", "data-structures", "algorithms", "aws", "ci-cd", "cybersecurity-fundamentals"].includes(courseSlug);
  const tabs = useMemo<TabDefinition[]>(() => {
    const next: TabDefinition[] = [{ id: "learn", label: "Learn", icon: BookOpen }];
    if (hasSyntaxContent || Boolean(initialSyntaxReferences?.length)) next.push({ id: "syntax", label: "Syntax", icon: Code2 });
    if (lessonExamples.length > 0) next.push({ id: "examples", label: "Examples", icon: FileCode });
    if (hasPracticeContent || hasInteractivePractice) next.push({ id: "practice", label: "Practice", icon: ClipboardCheck });
    if (quiz) next.push({ id: "quiz", label: "Quiz", icon: ListChecks });
    return next;
  }, [hasInteractivePractice, hasPracticeContent, hasSyntaxContent, initialSyntaxReferences?.length, lessonExamples.length, quiz]);

  const lessonProgress = progress?.lessons.find(item => item.lesson_id === lesson.id);
  const percentage = progress && progress.total_lessons ? (progress.completed_lessons / progress.total_lessons) * 100 : 0;

  useEffect(() => { setShowEnglishFallback(false); }, [locale, lesson.id]);
  useEffect(() => { setActiveTab("learn"); setExampleIndex(0); }, [lesson.id]);

  useEffect(() => {
    const localState = getLocalLessonState(courseSlug, lesson.id);
    setCompleted(localState.completed);
    setBookmarked(localState.bookmarked);
    let active = true;
    lessonQuizApi.get(lesson.id).then(value => { if (active) setQuiz(value ?? lesson.quiz ?? null); }).catch(() => { if (active) setQuiz(lesson.quiz ?? null); }).finally(() => { if (active) setQuizLoading(false); });
    return () => { active = false; };
  }, [courseSlug, lesson.id, lesson.quiz]);

  useEffect(() => {
    const localState = getLocalLessonState(courseSlug, lesson.id);
    let active = true;
    api.courseProgress(courseSlug)
      .then(value => {
        if (!active) return;
        setProgress(value);
        setCompleted(localState.completed || value.lessons.find(item => item.lesson_id === lesson.id)?.completed === true);
      })
      .catch(() => { if (active) setProgress(null); });
    if (visitedLesson.current !== lesson.id) {
      visitedLesson.current = lesson.id;
      saveLocalLessonState(courseSlug, lesson.id, { lastVisitedAt: new Date().toISOString() });
      api.visitLesson(lesson.id, csrf()).catch(() => { /* Anonymous visitors and non-enrolled students simply do not record a visit. */ });
    }
    return () => { active = false; };
  }, [courseSlug, lesson.id]);

  async function complete() {
    setMessage("");
    const nextCompleted = !completed;
    try {
      await api.progress(lesson.id, nextCompleted, csrf());
      setCompleted(nextCompleted);
      saveLocalLessonState(courseSlug, lesson.id, { completed: nextCompleted });
      setMessage(t(nextCompleted ? "lessonMarked" : "lessonReopened"));
      api.courseProgress(courseSlug).then(setProgress).catch(() => {});
    } catch {
      setCompleted(nextCompleted);
      saveLocalLessonState(courseSlug, lesson.id, { completed: nextCompleted });
      setMessage(t("localProgressSaved"));
    }
  }
  async function toggleBookmark() {
    setMessage("");
    try {
      const result = await api.bookmark(lesson.id, csrf());
      setBookmarked(result.bookmarked);
      saveLocalLessonState(courseSlug, lesson.id, { bookmarked: result.bookmarked });
    } catch {
      const nextBookmarked = !bookmarked;
      setBookmarked(nextBookmarked);
      saveLocalLessonState(courseSlug, lesson.id, { bookmarked: nextBookmarked });
      setMessage(t("localBookmarkSaved"));
    }
  }

  const allAnswered = Boolean(quiz && Object.keys(answers).length === quiz.questions.length);

  return (
    <div>
      <div className="relative mb-3 border-b border-line/70 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            {progress && <div className="flex max-w-xs items-center gap-2">
              <div className="w-full"><ProgressBar value={percentage} /></div>
              <span className="shrink-0 text-[11px] text-muted">
                {progress.completed_lessons}/{progress.total_lessons} {t("complete")}
              </span>
            </div>}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <LessonNotes courseId={courseId} lessonId={lesson.id} courseSlug={courseSlug} lessonSlug={lesson.slug} />
            <button
              onClick={toggleBookmark}
              className={`rounded-md border p-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:px-2.5 sm:py-1.5 ${bookmarked ? "border-line-active bg-surface-selected text-text" : "border-line text-paragraph hover:border-line-hover hover:bg-surface-hover hover:text-accent"}`}
              aria-pressed={bookmarked}
              aria-label={bookmarked ? t("bookmarked") : t("bookmark")}
            >
              <span className="inline-flex items-center gap-1.5"><Bookmark size={14} aria-hidden="true" /><span className="hidden sm:inline">{bookmarked ? t("bookmarked") : t("bookmark")}</span></span>
            </button>
            <button onClick={complete} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${completed ? "border border-line-active bg-surface-selected text-text hover:bg-surface-active" : "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"}`}>
              {completed && <CheckCircle2 size={14} className="text-success" aria-hidden="true" />}<span className="hidden sm:inline">{completed ? t("markIncomplete") : t("markComplete")}</span><span className="sm:hidden">{completed ? "Done" : "Complete"}</span>
            </button>
            <LessonAppearance />
          </div>
        </div>
        {lessonProgress?.last_visited_at && <p className="mt-2 text-[11px] text-muted">{t("lastVisited")} {new Date(lessonProgress.last_visited_at).toLocaleDateString()}</p>}
      </div>

      {message && <p className="mb-5 rounded-lg border border-info/30 bg-info-surface px-4 py-3 text-sm text-info" role="status">{message}</p>}

      <LessonTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      <article className="lesson-reader-content min-w-0 w-full max-w-full" aria-label={t("lessonContent")}>
        {locale === "my" && incompleteBurmese && <div className="mb-5 rounded-lg border border-warning/30 bg-warning-surface px-4 py-3 text-sm leading-6 text-warning" role="status"><p>{t("myanmarIncomplete")}</p><button type="button" className="mt-2 font-semibold text-warning underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={() => setShowEnglishFallback(true)}>{t("readEnglish")}</button></div>}
        {activeTab === "learn" && <section id="lesson-panel-learn" role="tabpanel" aria-labelledby="lesson-tab-learn"><OnThisPage content={lessonContent} /><LessonContent content={lessonContent} excludeSections={[...(locale === "en" ? ["Myanmar explanation"] : []), ...practiceSectionNames, "Next lesson"]} /></section>}
        {activeTab === "syntax" && <section id="lesson-panel-syntax" role="tabpanel" aria-labelledby="lesson-tab-syntax"><LessonContent content={lessonContent} includeSections={syntaxSectionNames} /><div className="mt-10"><SyntaxPanel items={syntaxReferences} loading={false} /></div></section>}
        {activeTab === "examples" && <section id="lesson-panel-examples" role="tabpanel" aria-labelledby="lesson-tab-examples">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div className="min-w-0"><h2 className="text-2xl font-bold text-text">{t("explainedExamples")}</h2><p className="mt-2 text-sm leading-7 text-muted">{t("readCode")}</p></div><label className="block w-full min-w-0 text-xs font-medium text-muted sm:w-auto">Choose an example<select value={exampleIndex} onChange={event => setExampleIndex(Number(event.target.value))} className="mt-1 block h-10 w-full min-w-0 max-w-full rounded-lg border border-line px-3 text-sm text-text sm:min-w-[220px] sm:w-auto">{lessonExamples.map((item, index) => <option key={item.id} value={index}>{t("example")} {index + 1}: {exampleText(item.title, locale)}</option>)}</select></label></div>
          {example && <div className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-accent">{t("example")} {exampleIndex + 1}</p><h3 className="mt-2 text-xl font-semibold text-text">{exampleText(example.title, locale)}</h3><p className="mt-2 text-sm leading-7 text-paragraph">{exampleText(example.objective, locale)}</p></div>{example.filename && <span className="rounded-full bg-surface-secondary px-2.5 py-1 font-mono text-xs text-accent">{example.filename}</span>}</div>
            {example.source_code ? <><p className="mt-4 text-sm text-muted">Source code</p><CodeSample code={example.source_code} language={example.language} label={example.language.toUpperCase()} filename={example.filename} /></> : <div className="mt-5 rounded-xl border border-info/30 bg-info-surface p-4 text-sm leading-7 text-paragraph"><p className="font-semibold text-info">Conceptual example</p><p className="mt-1">This example is grounded in the authored lesson explanation and should be reasoned through manually.</p></div>}
            {example.expected_output && <><p className="mt-5 text-sm font-semibold text-text">Expected output</p><CodeSample code={exampleText(example.expected_output, locale)} language="text" output label="Expected output" showLineNumbers={false} /></>}
            {example.expected_behavior && <><p className="mt-5 text-sm font-semibold text-text">Expected behavior</p><p className="mt-2 whitespace-pre-line leading-7 text-paragraph">{exampleText(example.expected_behavior, locale)}</p></>}
            <p className="mt-5 text-sm font-semibold text-text">Explanation</p><div className="mt-2 space-y-2">{example.explanation.map((item, index) => <p key={index} className="whitespace-pre-line leading-7 text-paragraph">{exampleText(item, locale)}</p>)}</div>
            {example.key_concepts.length > 0 && <div className="mt-5"><p className="text-sm font-semibold text-text">Key concepts</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-paragraph">{example.key_concepts.map((item, index) => <li key={index}>{exampleText(item, locale)}</li>)}</ul></div>}
            {example.practice_task && <div className="mt-5 rounded-xl border border-warning/30 bg-warning-surface p-4"><p className="text-sm font-semibold text-warning">Practice task</p><p className="mt-1 text-sm leading-7 text-paragraph">{exampleText(example.practice_task, locale)}</p></div>}
          </div>}
        </section>}
        {activeTab === "practice" && <section id="lesson-panel-practice" role="tabpanel" aria-labelledby="lesson-tab-practice"><div className="mb-6"><h2 className="text-2xl font-bold text-text">Practice</h2><p className="mt-2 text-sm leading-7 text-muted">Attempt the authored exercises first. Browser tools are loaded only when this tab is opened.</p></div>{hasPracticeContent ? <LessonContent content={lessonContent} includeSections={practiceSectionNames} hideSolutions /> : <EmptyTabState title="No authored exercise is attached to this lesson." description="Use the source examples below as manual practice, or continue to the next lesson when you are ready." />}{courseSlug === "html" && lesson.code_examples.some(item => item.language.toLowerCase() === "html") && <HtmlPlayground title={`${lesson.title} practice`} examples={lesson.code_examples.filter(item => item.language.toLowerCase() === "html").map(item => ({ title: item.title, code: item.code }))} />}{courseSlug === "css" && lesson.code_examples.some(item => item.language.toLowerCase() === "css") && <CssPlayground title={`${lesson.title} practice`} examples={[{ title: lesson.title, html: lesson.code_examples.find(item => item.language.toLowerCase() === "html")?.code ?? "<main><h1>CSS practice</h1><p>Edit the CSS.</p></main>", css: lesson.code_examples.find(item => item.language.toLowerCase() === "css")?.code ?? "" }]} />}{courseSlug === "javascript" && lesson.code_examples.some(item => item.language.toLowerCase() === "javascript") && <JavascriptPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "javascript")?.code ?? ""} />}{courseSlug === "python" && lesson.code_examples.some(item => item.language.toLowerCase() === "python") && <PythonPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "python")?.code ?? ""} />}{courseSlug === "java" && lesson.code_examples.some(item => item.language.toLowerCase() === "java") && <JavaPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "java")?.code ?? ""} />}{courseSlug === "advanced-java" && lesson.code_examples.some(item => item.language.toLowerCase() === "java") && <AdvancedJavaLab files={lesson.code_examples.filter(item => item.language.toLowerCase() === "java").map(item => ({ filename: item.filename ?? "Main.java", code: item.code, language: item.language }))} />}{courseSlug === "jquery" && lesson.code_examples.some(item => item.language.toLowerCase() === "jquery") && <JqueryPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "jquery")?.code ?? ""} />}{courseSlug === "bootstrap" && lesson.code_examples.some(item => item.language.toLowerCase() === "html") && <BootstrapPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "html")?.code ?? ""} />}{courseSlug === "typescript" && lesson.code_examples.some(item => item.language.toLowerCase() === "typescript") && <TypescriptPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "typescript")?.code ?? ""} />}{courseSlug === "php" && lesson.code_examples.some(item => item.language.toLowerCase() === "php") && <PhpPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "php")?.code ?? ""} />}{courseSlug === "csharp" && lesson.code_examples.some(item => item.language.toLowerCase() === "csharp") && <CsharpPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "csharp")?.code ?? ""} />}{courseSlug === "dart" && lesson.code_examples.some(item => item.language.toLowerCase() === "dart") && <DartPlayground title={`${lesson.title} practice`} code={lesson.code_examples.find(item => item.language.toLowerCase() === "dart")?.code ?? ""} />}{courseSlug === "data-analysis" && <DataAnalysisLab title={`${lesson.title} dataset lab`} />}{courseSlug === "data-structures" && <div className="mt-8 overflow-hidden rounded-2xl border border-line"><DataStructuresVisualizer /></div>}{courseSlug === "algorithms" && <div className="mt-8 overflow-hidden rounded-2xl border border-line"><AlgorithmsVisualizer /></div>}{courseSlug === "aws" && <div className="mt-8 overflow-hidden rounded-2xl border border-line"><AWSArchitectureExplorer compact /></div>}{courseSlug === "ci-cd" && <div className="mt-8 overflow-hidden rounded-2xl border border-line"><CICDPipelineVisualizer compact /></div>}{courseSlug === "cybersecurity-fundamentals" && <div className="mt-8 overflow-hidden rounded-2xl border border-line"><CybersecurityVisualizer compact /></div>}{!hasInteractivePractice && lesson.code_examples.length > 0 && <div className="mt-6 rounded-xl border border-info/30 bg-info-surface p-4 text-sm leading-7 text-paragraph"><p className="font-semibold text-info">Manual practice</p><p className="mt-1">This lesson does not claim a browser compiler for {example?.language ?? "this language"}. Copy the source, run it in the recommended toolchain, and compare your result with the authored explanation or expected output.</p></div>}</section>}
        {activeTab === "quiz" && !quizLoading && quiz && (
        <section id="lesson-panel-quiz" role="tabpanel" aria-labelledby="lesson-tab-quiz" className="mt-10 rounded-2xl bg-surface p-5 sm:p-6">
          <h2 id="lesson-quiz-title" className="text-xl font-bold">{quiz.title}</h2>
          <p className="mt-2 text-sm text-paragraph">Answer the questions, then submit to save a real attempt. Your score is stored with your account.</p>
          {quiz.latest_attempt && <p className="mt-2 text-xs text-muted">Previous attempt: {quiz.latest_attempt.score}/{quiz.latest_attempt.total}</p>}
          <div className="mt-5 space-y-6">
            {quiz.questions.map(question => (
              <fieldset key={question.id}>
                <legend className="font-medium text-text">{question.position}. {question.prompt}</legend>
                <div className="mt-3 space-y-2">
                  {question.options.length > 0 ? question.options.map(option => (
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-paragraph transition-colors hover:bg-surface-hover hover:text-text has-[:checked]:bg-surface-selected has-[:checked]:text-text" key={option}>
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() => setAnswers(current => ({ ...current, [question.id]: option }))}
                      />
                      {option}
                    </label>
                  )) : <label className="block text-sm text-muted"><span className="sr-only">Answer</span><input type="text" value={answers[question.id] ?? ""} onChange={event => setAnswers(current => ({ ...current, [question.id]: event.target.value }))} placeholder="Type your answer" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm text-text placeholder:text-muted" /></label>}
                </div>
              </fieldset>
            ))}
          </div>
          <button
            className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-muted disabled:opacity-100"
            disabled={!allAnswered || quizSubmitting}
            onClick={async () => {
              setQuizSubmitting(true);
              setMessage("");
              try {
                const result = await lessonQuizApi.submit(lesson.id, answers, csrf());
                setQuizResult(result);
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "Sign in and enroll to submit this quiz.");
              } finally {
                setQuizSubmitting(false);
              }
            }}
          >
            {quizSubmitting ? "Submitting…" : "Submit quiz"}
          </button>
          {quizResult && (
            <div className="mt-5 rounded-xl border border-line p-4" role="status" aria-live="polite">
              <p className="font-semibold">Score: {quizResult.score}/{quizResult.total}</p>
              <div className="mt-3 space-y-2 text-sm text-paragraph">
                {quizResult.feedback.map(item => (
                  <p key={item.question_id} className={item.correct ? "text-success" : "text-warning"}>
                    {item.correct ? "Correct" : "Review"}: {item.explanation}
                  </p>
                ))}
                <button type="button" onClick={() => { setAnswers({}); setQuizResult(null); }} className="mt-3 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-accent hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Retry quiz</button>
              </div>
            </div>
          )}
        </section>
      )}
        {activeTab === "quiz" && quizLoading && <div id="lesson-panel-quiz" role="tabpanel" aria-labelledby="lesson-tab-quiz" aria-live="polite" className="rounded-xl border border-line bg-surface p-5 text-sm text-muted">Loading quiz…</div>}
        {activeTab === "quiz" && !quizLoading && !quiz && <EmptyTabState title="No quiz is linked to this lesson." description="The quiz tab is normally hidden when no published quiz exists. This state is shown only while the lesson is resolving its quiz data." />}
      </article>
    </div>
  );
}
