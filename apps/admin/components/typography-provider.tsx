"use client";
import { useEffect } from "react";
export function TypographyProvider() {
  useEffect(() => { let active = true; fetch("/api/v1/public/platform-config", { credentials: "include", cache: "no-store" }).then(response => response.ok ? response.json() : null).then(config => { if (!active || !config?.typography) return; const t = config.typography; const s = t.font_stacks ?? {}; const root = document.documentElement; const values: Record<string, string> = { "--font-family-en": s.english, "--font-family-mm": s.myanmar, "--font-family-code": s.code, "--font-size-body": `${t.body_font_size}px`, "--font-size-heading": `${t.heading_font_size}px`, "--font-size-code": `${t.code_font_size}px`, "--line-height-body": String(t.body_line_height), "--heading-weight": String(t.heading_weight) }; Object.entries(values).forEach(([key, value]) => { if (value) root.style.setProperty(key, value); }); }).catch(() => undefined); return () => { active = false; }; }, []);
  return null;
}
