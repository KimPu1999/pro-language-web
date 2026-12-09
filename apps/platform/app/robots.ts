import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexableDeployment } from "@/lib/seo/config";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexableDeployment()) return { rules: { userAgent: "*", disallow: "/" }, sitemap: absoluteUrl("/sitemap.xml") };
  return { rules: { userAgent: "*", allow: ["/courses", "/projects", "/exercises", "/quizzes", "/visualizers", "/about", "/contact", "/careers/paths"], disallow: ["/admin", "/api/", "/dashboard", "/bookmarks", "/notes", "/settings", "/downloads", "/offline", "/login", "/verify", "/search", "/search-index.json"] }, sitemap: absoluteUrl("/sitemap.xml") };
}
