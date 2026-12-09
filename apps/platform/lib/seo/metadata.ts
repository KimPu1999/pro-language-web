import type { Metadata } from "next";
import { absoluteUrl, canonicalPath, seoRobots, siteSEO } from "./config";

export function pageMetadata({ title, description, path, image, type = "website", index = true, locale = "en" }: { title: string; description: string; path: string; image?: string | null; type?: "website" | "article"; index?: boolean; locale?: "en" | "my" }): Metadata {
  const canonical = canonicalPath(path);
  const socialImage = image || siteSEO.defaultImage;
  return {
    title,
    description,
    alternates: { canonical },
    robots: seoRobots(index),
    openGraph: { title, description, url: absoluteUrl(canonical), siteName: siteSEO.siteName, type, locale: locale === "my" ? "my_MM" : "en_US", images: [{ url: absoluteUrl(socialImage), width: 1200, height: 630, alt: `${siteSEO.siteName} — ${title}` }] },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl(socialImage)] },
  };
}

export function titleForContent(title: string) {
  return title.trim() || siteSEO.siteName;
}
