"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { LessonSummary } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

function BoundaryButton({ direction, title }: { direction: "previous" | "next"; title: string }) {
  const { t } = useI18n();
  const Icon = direction === "previous" ? ArrowLeft : ArrowRight;
  return <span aria-disabled="true" className={`inline-flex min-w-28 max-w-full cursor-not-allowed items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-muted opacity-60 ${direction === "next" ? "justify-end" : ""}`}><Icon size={15} aria-hidden="true" /><span className="truncate">{t(direction)}{title ? ` · ${title}` : ""}</span></span>;
}

export function LessonNavigationButtons({ courseSlug, previous, next }: { courseSlug: string; previous?: LessonSummary; next?: LessonSummary }) {
  const { t } = useI18n();
  return <nav className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm" aria-label={t("lessonNavigation")}>
    {previous ? <Link className="inline-flex min-w-0 max-w-[48%] items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={`/courses/${courseSlug}/learn/${previous.slug}`}><ArrowLeft size={15} aria-hidden="true" /><span className="truncate">{previous.title}</span></Link> : <BoundaryButton direction="previous" title="" />}
    {next ? <Link className="inline-flex min-w-0 max-w-[48%] items-center justify-end gap-1.5 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={`/courses/${courseSlug}/learn/${next.slug}`}><span className="truncate">{next.title}</span><ArrowRight size={15} aria-hidden="true" /></Link> : <BoundaryButton direction="next" title="" />}
  </nav>;
}
