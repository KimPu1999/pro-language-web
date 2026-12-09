"use client";

import { useEffect, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useTheme, type ThemeMode } from "@/components/theme-provider";

type ReadingValues = { fontSize: string; codeSize: string; lineHeight: string; width: string; fontFamily: string };
const defaults: ReadingValues = { fontSize: "16px", codeSize: "14px", lineHeight: "1.75", width: "880px", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" };

function apply(values: ReadingValues) {
  const root = document.documentElement;
  root.style.setProperty("--font-size-body", values.fontSize);
  root.style.setProperty("--font-size-code", values.codeSize);
  root.style.setProperty("--line-height-body", values.lineHeight);
  root.style.setProperty("--lesson-reading-width", values.width);
  root.style.setProperty("--font-family-en", values.fontFamily);
}

export function LessonAppearance() {
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(defaults);

  useEffect(() => {
    const next = {
      fontSize: localStorage.getItem("cm_font_size") || defaults.fontSize,
      codeSize: localStorage.getItem("cm_code_font_size") || defaults.codeSize,
      lineHeight: localStorage.getItem("cm_line_height") || defaults.lineHeight,
      width: localStorage.getItem("cm_reading_width") || defaults.width,
      fontFamily: localStorage.getItem("cm_font_family") || defaults.fontFamily,
    };
    setValues(next);
    apply(next);
  }, []);

  function update<K extends keyof ReadingValues>(key: K, value: ReadingValues[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    const storageKey = key === "codeSize" ? "cm_code_font_size" : key === "fontSize" ? "cm_font_size" : key === "lineHeight" ? "cm_line_height" : key === "width" ? "cm_reading_width" : "cm_font_family";
    localStorage.setItem(storageKey, value);
    apply(next);
  }

  function reset() {
    setValues(defaults);
    ["cm_font_size", "cm_code_font_size", "cm_line_height", "cm_reading_width", "cm_font_family"].forEach(key => localStorage.removeItem(key));
    apply(defaults);
  }

  return <div className="relative">
    <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="lesson-appearance-panel" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-paragraph transition-colors hover:border-line-hover hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><SlidersHorizontal size={15} aria-hidden="true" /><span className="hidden sm:inline">Reading settings</span><span className="sr-only sm:hidden">Reading settings</span></button>
    {open && <div id="lesson-appearance-panel" role="dialog" aria-label="Reading settings" className="absolute right-0 z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-4 shadow-xl">
      <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-semibold text-text">Reading settings</h2><p className="mt-1 text-xs text-muted">Saved on this browser.</p></div><button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-accent hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><RotateCcw size={13} aria-hidden="true" /> Reset</button></div>
      <div className="mt-4 space-y-3 text-xs text-muted">
        <label className="block">Theme<select value={mode} onChange={event => setMode(event.target.value as ThemeMode)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label className="block">Reading font<select value={values.fontFamily} onChange={event => update("fontFamily", event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="Inter, ui-sans-serif, system-ui, sans-serif">Inter</option><option value="system-ui, sans-serif">System sans</option><option value='"Noto Sans Myanmar", sans-serif'>Noto Sans Myanmar</option></select></label>
        <div className="grid grid-cols-2 gap-3"><label>Text size<select value={values.fontSize} onChange={event => update("fontSize", event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="15px">15px</option><option value="16px">16px</option><option value="18px">18px</option><option value="20px">20px</option></select></label><label>Code size<select value={values.codeSize} onChange={event => update("codeSize", event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="13px">13px</option><option value="14px">14px</option><option value="16px">16px</option></select></label></div>
        <div className="grid grid-cols-2 gap-3"><label>Line spacing<select value={values.lineHeight} onChange={event => update("lineHeight", event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="1.6">Compact</option><option value="1.75">Comfortable</option><option value="1.9">Relaxed</option></select></label><label>Reading width<select value={values.width} onChange={event => update("width", event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-line px-2 text-sm text-text"><option value="760px">Narrow</option><option value="880px">Comfortable</option><option value="960px">Wide</option></select></label></div>
      </div>
    </div>}
  </div>;
}
