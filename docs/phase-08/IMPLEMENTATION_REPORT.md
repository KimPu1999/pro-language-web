# Phase 08 implementation report

Phase 08 adds a production-oriented SEO, metadata, structured-data, security-header, CI, and deployment foundation to `apps/platform`. The legacy FastAPI/backend source was preserved.

## Verified inventory

- 50 published courses
- 1,838 modules
- 7,598 published lesson records
- 787 exercises
- 7,564 quizzes and 28,625 quiz questions
- 1,467 project records derived from published project/capstone lessons
- 3 algorithm visualizers
- 17,472 unique sitemap URLs; three existing jQuery lesson-slug and three related quiz-route collisions are reported as warnings and deduplicated

## Completed

- Centralized `NEXT_PUBLIC_SITE_URL`-based metadata and canonical URL helpers.
- Root, course, lesson, project, exercise, quiz, visualizer, tool, section, and error metadata coverage.
- `/sitemap.xml` generated from published static content and `/robots.txt` with private-route policies.
- Safe JSON-LD for WebSite, Organization, Course, LearningResource, ItemList, and BreadcrumbList.
- Reusable accessible breadcrumbs and a branded 1200x630 SVG social image.
- Preview noindex policy and production-only HSTS condition.
- CSP, frame, MIME, referrer, and permissions headers in `next.config.mjs`.
- SEO validation/audit scripts and a platform CI job.
- Security workflow with dependency audit command.
- Public `.env.example` guidance for site URL and indexability.
- Existing PWA/offline, IndexedDB, learner progress, Admin Studio, content, and public deep links remain in place.

## Actual verification

- `npm run typecheck`: pass.
- `npm run content:validate`: pass.
- `npm run content:audit`: pass.
- `npm run offline:validate`: pass.
- `npm run seo:validate`: pass with 6 duplicate-content warnings.
- `npm run seo:audit`: pass; 0 broken static-content references.
- `npm run build`: pass; 7,768 generated routes.
- `npm audit --audit-level=high`: not completed locally because the sandbox could not resolve `registry.npmjs.org`; CI must run it with network access.

## Not claimed

No Vercel deployment, custom-domain/DNS change, HTTPS certificate check, Search Console verification, Lighthouse run, axe-core run, Playwright run, or production browser screenshot was performed in this workspace.
