import type { Config } from "tailwindcss";

const config: Config = { darkMode: "class", content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { ink: "var(--color-background)", surface: "var(--color-surface)", elevated: "var(--color-surface-hover)", line: "var(--color-border)", primary: "var(--color-primary)", success: "#22C55E", warning: "#D97706", indigo: { 100: "#FCE4EC", 200: "#F8C8D8", 300: "#CC7892", 400: "#A74665", 500: "#98445E", 600: "#80374E", 700: "#542C39" } }, fontFamily: { sans: ["Inter", "Noto Sans Myanmar", "sans-serif"], mono: ["JetBrains Mono", "monospace"] }, boxShadow: { glow: "0 0 32px rgba(204,120,146,.18)" } } }, plugins: [] };
export default config;
