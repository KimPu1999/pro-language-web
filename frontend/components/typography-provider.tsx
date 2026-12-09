"use client";
import { useEffect } from "react";
export function TypographyProvider() {
  useEffect(() => { document.documentElement.style.setProperty("--font-family-en", "Inter, ui-sans-serif, system-ui, sans-serif"); document.documentElement.style.setProperty("--font-family-mm", '"Noto Sans Myanmar", sans-serif'); document.documentElement.style.setProperty("--font-family-code", '"JetBrains Mono", ui-monospace, monospace'); }, []);
  return null;
}
