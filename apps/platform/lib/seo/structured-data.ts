import { absoluteUrl, organization, siteSEO } from "./config";

export type BreadcrumbItem = { name: string; href?: string };

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, position) => ({ "@type": "ListItem", position: position + 1, name: item.name, ...(item.href ? { item: absoluteUrl(item.href) } : {}) })) };
}

export function websiteSchema() {
  return { "@context": "https://schema.org", "@type": "WebSite", name: siteSEO.siteName, url: siteSEO.siteUrl, description: siteSEO.description, inLanguage: siteSEO.supportedLocales.map((locale) => locale === "my" ? "my" : "en") };
}

export function organizationSchema() {
  return { "@context": "https://schema.org", "@type": "Organization", name: organization.name, url: organization.url, logo: organization.logo };
}

export function courseSchema(course: { title: string; description?: string; short_description?: string; slug: string; language?: { name?: string | null; slug?: string | null }; level?: string; outcomes?: string[]; requirements?: string[] }) {
  const description = course.description || course.short_description || `Learn ${course.title} through a published, self-paced curriculum.`;
  return { "@context": "https://schema.org", "@type": "Course", name: course.title, description, url: absoluteUrl(`/courses/${course.slug}`), provider: { "@type": "Organization", name: organization.name, url: organization.url }, inLanguage: course.language?.slug === "my" ? "my" : "en", ...(course.level ? { educationalLevel: course.level } : {}), ...(course.outcomes?.length ? { teaches: course.outcomes } : {}), ...(course.requirements?.length ? { coursePrerequisites: course.requirements.join("; ") } : {}) };
}

export function learningResourceSchema({ title, description, path, courseTitle, language = "en", moduleTitle }: { title: string; description: string; path: string; courseTitle: string; language?: "en" | "my"; moduleTitle?: string }) {
  return { "@context": "https://schema.org", "@type": "LearningResource", name: title, headline: title, description, url: absoluteUrl(path), learningResourceType: "Lesson", inLanguage: language, isPartOf: { "@type": "Course", name: courseTitle, url: absoluteUrl(path.split("/learn/")[0]) }, ...(moduleTitle ? { educationalUse: moduleTitle } : {}), author: { "@type": "Organization", name: organization.name, url: organization.url } };
}

export function itemListSchema(name: string, items: Array<{ name: string; path: string }>) {
  return { "@context": "https://schema.org", "@type": "ItemList", name, itemListElement: items.map((item, position) => ({ "@type": "ListItem", position: position + 1, name: item.name, url: absoluteUrl(item.path) })) };
}
