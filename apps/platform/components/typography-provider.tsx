"use client";
import { useEffect } from "react";
export function TypographyProvider() {
  useEffect(() => { const root = document.documentElement; root.style.setProperty("--font-family-en", "Inter, ui-sans-serif, system-ui, sans-serif"); root.style.setProperty("--font-family-mm", "Noto Sans Myanmar, Myanmar Text, sans-serif"); root.style.setProperty("--font-family-code", "ui-monospace, SFMono-Regular, Menlo, monospace"); }, []);
  return null;
}
