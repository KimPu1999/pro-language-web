# Sitemap report

`app/sitemap.ts` serves `/sitemap.xml` using actual published courses, lessons, derived projects/exercises/quizzes, three visualizers, and stable public catalog pages. It emits absolute URLs, deduplicates existing duplicate lesson slugs, and does not invent modification dates.

Coverage: 17,472 unique URLs. Admin, dashboards, notes, bookmarks, settings, downloads, offline internals, search, and invalid routes are excluded.
