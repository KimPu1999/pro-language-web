"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { api, lessonQuizApi } from "@/lib/api";
import type { CourseProgress, Lesson, LessonQuiz } from "@/lib/types";
import { csrf } from "@/components/auth-form";
import { LessonContent, CodeSample } from "@/components/lesson-content";
import { HtmlPlayground } from "@/components/html-playground";
import { CssPlayground } from "@/components/css-playground";
import { JavascriptPlayground } from "@/components/javascript-playground";
import { PythonPlayground } from "@/components/python-playground";
import { JavaPlayground } from "@/components/java-playground";
import { AdvancedJavaLab } from "@/components/advanced-java-lab";
import { JqueryPlayground } from "@/components/jquery-playground";
import { BootstrapPlayground } from "@/components/bootstrap-playground";
import { TypescriptPlayground } from "@/components/typescript-playground";
import { PhpPlayground } from "@/components/php-playground";
import { CsharpPlayground } from "@/components/csharp-playground";
import { DartPlayground } from "@/components/dart-playground";
import { DataAnalysisLab } from "@/components/data-analysis-lab";
import { DataStructuresVisualizer } from "@/components/data-structures-visualizer";
import { AlgorithmsVisualizer } from "@/components/algorithms-visualizer";
import { AWSArchitectureExplorer } from "@/components/aws-architecture-explorer";
import { CICDPipelineVisualizer } from "@/components/ci-cd-pipeline-visualizer";
import { CybersecurityVisualizer } from "@/components/cybersecurity-visualizer";
import { LessonNotes } from "@/components/notebook-page";
import { useI18n } from "@/lib/i18n";

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-label="Lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function LessonReader({ lesson, courseId, courseSlug, courseTitle, moduleTitle, modulePosition }: { lesson: Lesson; courseId: string; courseSlug: string; courseTitle: string; moduleTitle?: string; modulePosition?: number }) {
  const { locale, t, localized } = useI18n();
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
  const [showEnglishFallback, setShowEnglishFallback] = useState(false);
  const example = lesson.code_examples[exampleIndex];
  const hasBurmese = Boolean(lesson.content_mm?.trim());
  const translationStatus = lesson.translation_status ?? (hasBurmese && lesson.content_mm!.length < lesson.content_en.length * 0.8 ? "partial" : hasBurmese ? "available" : "missing");
  const incompleteBurmese = locale === "my" && translationStatus !== "available";
  const lessonContent = locale === "my" && !showEnglishFallback
    ? (hasBurmese ? lesson.content_mm ?? "" : lesson.content_en)
    : localized(lesson.content_en, null);
  const visitedLesson = useRef<string | null>(null);

  const lessonProgress = progress?.lessons.find(item => item.lesson_id === lesson.id);
  const percentage = progress && progress.total_lessons ? (progress.completed_lessons / progress.total_lessons) * 100 : 0;

  useEffect(() => { setShowEnglishFallback(false); }, [locale, lesson.id]);

  useEffect(() => {
    let active = true;
    lessonQuizApi.get(lesson.id).then(value => { if (active) setQuiz(value); }).catch(() => { if (active) setQuiz(null); }).finally(() => { if (active) setQuizLoading(false); });
    return () => { active = false; };
  }, [lesson.id]);

  useEffect(() => {
    let active = true;
    api.courseProgress(courseSlug)
      .then(value => {
        if (!active) return;
        setProgress(value);
        setCompleted(value.lessons.find(item => item.lesson_id === lesson.id)?.completed ?? false);
      })
      .catch(() => { if (active) setProgress(null); });
    if (visitedLesson.current !== lesson.id) {
      visitedLesson.current = lesson.id;
      api.visitLesson(lesson.id, csrf()).catch(() => { /* Anonymous visitors and non-enrolled students simply do not record a visit. */ });
    }
    return () => { active = false; };
  }, [courseSlug, lesson.id]);

  async function complete() {
    setMessage("");
    try {
      await api.progress(lesson.id, true, csrf());
      setCompleted(true);
      setMessage(t("lessonMarked"));
      api.courseProgress(courseSlug).then(setProgress).catch(() => {});
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t("signInProgress"));
    }
  }
  async function toggleBookmark() {
    setMessage("");
    try {
      const result = await api.bookmark(lesson.id, csrf());
      setBookmarked(result.bookmarked);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t("signInBookmark"));
    }
  }

  const allAnswered = Boolean(quiz && Object.keys(answers).length === quiz.questions.length);

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-2 mb-6 border-b border-line bg-ink/95 px-2 py-3 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">
              <span className="text-accent">{courseTitle}</span> · {t("lesson")} {lesson.order_index}
              {moduleTitle ? ` · ${t("module")} ${modulePosition ?? ""} ${moduleTitle}` : ""}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="w-full max-w-xs"><ProgressBar value={percentage} /></div>
              <span className="shrink-0 text-[11px] text-muted">
                {progress ? `${progress.completed_lessons}/${progress.total_lessons} ${t("complete")}` : t("signInProgress")}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/community/questions/ask?type=question&course_id=${encodeURIComponent(courseId)}&lesson_id=${encodeURIComponent(lesson.id)}`} className="rounded-lg border border-line px-3 py-2 text-sm text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Discuss this lesson</Link>
            <button
              onClick={toggleBookmark}
              className={`rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${bookmarked ? "border-line-active bg-surface-selected text-text" : "border-line text-paragraph hover:border-line-hover hover:bg-surface-hover hover:text-accent"}`}
              aria-pressed={bookmarked}
            >
              {bookmarked ? t("bookmarked") : t("bookmark")}
            </button>
            <button onClick={complete} disabled={completed} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-default disabled:bg-surface-disabled disabled:text-muted disabled:opacity-100">
              {completed && <CheckCircle2 size={15} className="text-success" aria-hidden="true" />}{completed ? t("completed") : t("markComplete")}
            </button>
          </div>
        </div>
        {lessonProgress?.last_visited_at && <p className="mt-2 text-[11px] text-muted">{t("lastVisited")} {new Date(lessonProgress.last_visited_at).toLocaleDateString()}</p>}
      </div>

      {message && <p className="mb-5 rounded-lg border border-info/30 bg-info-surface px-4 py-3 text-sm text-info" role="status">{message}</p>}

      <LessonNotes courseId={courseId} lessonId={lesson.id} courseSlug={courseSlug} lessonSlug={lesson.slug} />

      <article aria-label={t("lessonContent")}>
        {locale === "my" && incompleteBurmese && <div className="mb-5 rounded-lg border border-warning/30 bg-warning-surface px-4 py-3 text-sm leading-6 text-warning" role="status"><p>{t("myanmarIncomplete")}</p><button type="button" className="mt-2 font-semibold text-warning underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={() => setShowEnglishFallback(true)}>{t("readEnglish")}</button></div>}
        <LessonContent content={lessonContent} excludeSections={locale === "en" ? ["Myanmar explanation"] : []} />
      </article>

      {lesson.code_examples.length > 0 && (
        <section className="mt-10" aria-label={t("codeExamples")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{t("explainedExamples")}</h2>
              <p className="mt-1 text-sm text-muted">{t("readCode")}</p>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("codeExamples")}>
              {lesson.code_examples.map((item, index) => (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={index === exampleIndex}
                  onClick={() => setExampleIndex(index)}
                  className={`rounded-lg px-3 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${index === exampleIndex ? "bg-surface-selected text-text" : "bg-surface text-paragraph hover:bg-surface-hover hover:text-accent"}`}
                >
                  {t("example")} {index + 1}
                </button>
              ))}
            </div>
          </div>
          {example && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-text">{example.title}</h3>
              <CodeSample code={example.code} language={example.language} label={example.filename ?? example.language.toUpperCase()} />
              {example.description && <div className="mt-3 whitespace-pre-line rounded-xl border border-line bg-surface/60 p-5 text-sm leading-7 text-paragraph">{example.description}</div>}
            </div>
          )}
        </section>
      )}

      {courseSlug === "html" && lesson.code_examples.some(item => item.language.toLowerCase() === "html") && (
        <HtmlPlayground
          title={`${lesson.title} practice`}
          examples={lesson.code_examples
            .filter(item => item.language.toLowerCase() === "html")
            .map(item => ({ title: item.title, code: item.code }))}
        />
      )}

      {courseSlug === "css" && lesson.code_examples.some(item => item.language.toLowerCase() === "css") && (
        <CssPlayground
          title={`${lesson.title} practice`}
          examples={[{
            title: lesson.title,
            html: lesson.code_examples.find(item => item.language.toLowerCase() === "html")?.code ?? "<main><h1>CSS practice</h1><p>Edit the CSS.</p></main>",
            css: lesson.code_examples.find(item => item.language.toLowerCase() === "css")?.code ?? "",
          }]}
        />
      )}

      {courseSlug === "javascript" && lesson.code_examples.some(item => item.language.toLowerCase() === "javascript") && (
        <JavascriptPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "javascript")?.code ?? ""}
        />
      )}

      {courseSlug === "python" && lesson.code_examples.some(item => item.language.toLowerCase() === "python") && (
        <PythonPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "python")?.code ?? ""}
        />
      )}

      {courseSlug === "java" && lesson.code_examples.some(item => item.language.toLowerCase() === "java") && (
        <JavaPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "java")?.code ?? ""}
        />
      )}

      {courseSlug === "advanced-java" && lesson.code_examples.some(item => item.language.toLowerCase() === "java") && (
        <AdvancedJavaLab
          files={lesson.code_examples.filter(item => item.language.toLowerCase() === "java").map(item => ({ filename: item.filename ?? "Main.java", code: item.code, language: item.language }))}
        />
      )}

      {courseSlug === "jquery" && lesson.code_examples.some(item => item.language.toLowerCase() === "jquery") && (
        <JqueryPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "jquery")?.code ?? ""}
        />
      )}

      {courseSlug === "bootstrap" && lesson.code_examples.some(item => item.language.toLowerCase() === "html") && (
        <BootstrapPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "html")?.code ?? ""}
        />
      )}

      {courseSlug === "typescript" && lesson.code_examples.some(item => item.language.toLowerCase() === "typescript") && (
        <TypescriptPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "typescript")?.code ?? ""}
        />
      )}

      {courseSlug === "php" && lesson.code_examples.some(item => item.language.toLowerCase() === "php") && (
        <PhpPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "php")?.code ?? ""}
        />
      )}

      {courseSlug === "csharp" && lesson.code_examples.some(item => item.language.toLowerCase() === "csharp") && (
        <CsharpPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "csharp")?.code ?? ""}
        />
      )}

      {courseSlug === "dart" && lesson.code_examples.some(item => item.language.toLowerCase() === "dart") && (
        <DartPlayground
          title={`${lesson.title} practice`}
          code={lesson.code_examples.find(item => item.language.toLowerCase() === "dart")?.code ?? ""}
        />
      )}

      {courseSlug === "data-analysis" && (
        <DataAnalysisLab title={`${lesson.title} dataset lab`} />
      )}

      {courseSlug === "data-structures" && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-violet-400/20">
          <DataStructuresVisualizer />
        </div>
      )}

      {courseSlug === "algorithms" && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-orange-400/20">
          <AlgorithmsVisualizer />
        </div>
      )}

      {courseSlug === "aws" && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-orange-400/20">
          <AWSArchitectureExplorer compact />
        </div>
      )}

      {courseSlug === "ci-cd" && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-blue-400/20">
          <CICDPipelineVisualizer compact />
        </div>
      )}

      {courseSlug === "cybersecurity-fundamentals" && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-400/20">
          <CybersecurityVisualizer compact />
        </div>
      )}

      {!quizLoading && quiz && (
        <section className="mt-10 rounded-2xl bg-surface p-5 sm:p-6" aria-labelledby="lesson-quiz-title">
          <h2 id="lesson-quiz-title" className="text-xl font-bold">{quiz.title}</h2>
          <p className="mt-2 text-sm text-paragraph">Answer the questions, then submit to save a real attempt. Your score is stored with your account.</p>
          {quiz.latest_attempt && <p className="mt-2 text-xs text-muted">Previous attempt: {quiz.latest_attempt.score}/{quiz.latest_attempt.total}</p>}
          <div className="mt-5 space-y-6">
            {quiz.questions.map(question => (
              <fieldset key={question.id}>
                <legend className="font-medium text-text">{question.position}. {question.prompt}</legend>
                <div className="mt-3 space-y-2">
                  {question.options.map(option => (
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
                  ))}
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
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
