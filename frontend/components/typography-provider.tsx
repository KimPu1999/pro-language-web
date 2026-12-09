"use client";
import { useEffect } from "react";
export function TypographyProvider() {
  useEffect(() => { const root = document.documentElement; root.style.setProperty("--font-family-en", window.localStorage.getItem("cm_font_family") || "Inter, ui-sans-serif, system-ui, sans-serif"); root.style.setProperty("--font-family-mm", '"Noto Sans Myanmar", sans-serif'); root.style.setProperty("--font-family-code", window.localStorage.getItem("cm_code_font_family") || '"JetBrains Mono", ui-monospace, monospace'); root.style.setProperty("--font-size-body", window.localStorage.getItem("cm_font_size") || "16px"); root.style.setProperty("--font-size-code", window.localStorage.getItem("cm_code_font_size") || "14px"); }, []);
  return null;
}
