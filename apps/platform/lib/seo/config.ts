import type { Metadata } from "next";

export type SupportedLocale = "en" | "my";

export interface SiteSEOConfig {
  siteName: string;
  siteUrl: string;
  description: string;
  defaultLocale: SupportedLocale;
  supportedLocales: SupportedLocale[];
  defaultImage: string;
  titleTemplate: string;
}

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const siteUrl = (() => {
  if (!configuredUrl) return "http://localhost:3000";
  try {
    const parsed = new URL(configuredUrl);
    if (!/^https?:$/.test(parsed.protocol)) throw new Error("NEXT_PUBLIC_SITE_URL must use http or https");
    return parsed.toString().replace(/\/$/, "");
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute URL");
  }
})();

export const siteSEO: SiteSEOConfig = {
  siteName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "CodeMaster Academy",
  siteUrl,
  description: "Practical programming courses, public lessons, exercises, projects, and algorithm visualizers for independent learners.",
  defaultLocale: "en",
  supportedLocales: ["en", "my"],
  defaultImage: "/og/default.svg",
  titleTemplate: "%s | CodeMaster Academy",
};

export const organization = {
  name: siteSEO.siteName,
  url: siteSEO.siteUrl,
  logo: `${siteSEO.siteUrl}/branding/tkp.png`,
};

export function absoluteUrl(pathname = "/") {
  if (/^https?:\/\//i.test(pathname)) return new URL(pathname).toString();
  return new URL(pathname.startsWith("/") ? pathname : `/${pathname}`, `${siteSEO.siteUrl}/`).toString();
}

export function canonicalPath(pathname: string) {
  const normalized = `/${pathname.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  return normalized === "/" ? "/" : normalized;
}

export function isIndexableDeployment() {
  return process.env.VERCEL_ENV !== "preview" && process.env.NEXT_PUBLIC_INDEXABLE !== "false";
}

export function seoRobots(index = true): NonNullable<Metadata["robots"]> {
  const allowed = index && isIndexableDeployment();
  return { index: allowed, follow: allowed, googleBot: { index: allowed, follow: allowed, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } };
}
