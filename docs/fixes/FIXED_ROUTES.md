# Fixed routes

Added working route coverage for:

- `/skills` — static catalog skill hub.
- `/glossary` — searchable catalog-derived glossary index.
- `/community` — local-first community workspace page.
- `/playground` → `/tools/code-playground`.
- `/interview` → `/careers/interview`.
- `/roadmaps` → `/careers/paths`.
- `/portfolio` → `/careers/portfolio`.
- `/resume` → `/careers/resume`.
- `/goals` → `/careers/my-plan`.
- `/admin/curriculum` → `/admin/content-coverage`.

Course and lesson routes were verified without changing stable slugs or IDs. Invalid dynamic parameters still use `notFound()` where a static record is required.
