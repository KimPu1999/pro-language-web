"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";
type ThemeContextValue = { mode: ThemeMode; setMode: (mode: ThemeMode) => void; resolved: "light" | "dark" };
const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemTheme() { return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; }
function applyTheme(mode: ThemeMode) { const resolved = mode === "system" ? systemTheme() : mode; document.documentElement.classList.toggle("theme-light", resolved === "light"); document.documentElement.classList.toggle("theme-dark", resolved === "dark"); document.documentElement.dataset.theme = resolved; return resolved; }

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("system"); const [resolved, setResolved] = useState<"light" | "dark">("dark"); const [ready, setReady] = useState(false);
  useEffect(() => { const stored = window.localStorage.getItem("cm_theme"); if (stored === "light" || stored === "dark" || stored === "system") setMode(stored); setReady(true); }, []);
  useEffect(() => { if (typeof window === "undefined" || !ready) return; window.localStorage.setItem("cm_theme", mode); setResolved(applyTheme(mode)); const media = window.matchMedia("(prefers-color-scheme: light)"); const update = () => { if (mode === "system") setResolved(applyTheme("system")); }; media.addEventListener?.("change", update); return () => media.removeEventListener?.("change", update); }, [mode, ready]);
  const value = useMemo(() => ({ mode, setMode, resolved }), [mode, resolved]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() { const value = useContext(ThemeContext); if (!value) throw new Error("useTheme must be used inside ThemeProvider"); return value; }

export function ThemeControl() {
  const { mode, setMode } = useTheme(); const next = mode === "system" ? "light" : mode === "light" ? "dark" : "system"; const label = mode === "system" ? "System theme" : mode === "light" ? "Light theme" : "Dark theme"; const Icon = mode === "system" ? Monitor : mode === "light" ? Sun : Moon;
  return <button type="button" onClick={() => setMode(next)} className="rounded-md p-2 text-paragraph transition-colors hover:bg-surface-hover hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" aria-label={`${label}. Switch to ${next} theme`} title={label}><Icon size={17} aria-hidden="true" /></button>;
}
