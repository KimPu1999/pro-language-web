# Indexing policy

Public courses, lessons, projects, exercises, quizzes, visualizers, about, contact, and career-path landing pages are eligible for indexing. Admin, API, dashboards, bookmarks, notes, settings, downloads, offline internals, login, verification, and search are blocked in `robots.ts` and should also receive noindex metadata when their own routes are expanded.

Preview deployments are disallowed in `robots.ts` and inherit noindex/follow=false through the centralized deployment policy. Robots is not authentication; private data remains local or protected by the relevant application boundary.
