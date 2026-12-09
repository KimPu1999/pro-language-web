"use client";

import { Languages } from "lucide-react";
import { useI18n, type Locale } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const choose = (next: Locale) => { if (next !== locale) setLocale(next); };
  return <div className="inline-flex items-center gap-1 rounded-lg border border-line/80 bg-surface-secondary px-1.5 py-1 text-xs" aria-label={t("language")}>
    <Languages size={14} className="mx-1 text-muted" aria-hidden="true" />
    <button type="button" aria-pressed={locale === "en"} onClick={() => choose("en")} className={`rounded px-1.5 py-0.5 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${locale === "en" ? "bg-surface-active text-text" : "text-muted hover:bg-surface-hover hover:text-accent"}`}>EN</button>
    <span className="text-muted">|</span>
    <button type="button" aria-pressed={locale === "my"} onClick={() => choose("my")} className={`rounded px-1.5 py-0.5 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${locale === "my" ? "bg-surface-active text-text" : "text-muted hover:bg-surface-hover hover:text-accent"}`}>MM</button>
  </div>;
}
