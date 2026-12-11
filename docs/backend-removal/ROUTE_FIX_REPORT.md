# Route Fix Report

> Historical route snapshot. The current route/build evidence is in
> [FINAL_FRONTEND_PERFORMANCE_REPORT.md](../FINAL_FRONTEND_PERFORMANCE_REPORT.md).

The active App Router was verified after backend removal.

- Production build generated 7,781 pages.
- Full route audit tested 7,709 discovered public/static/representative routes: 7,709 passed, 0 failed.
- Invalid course, lesson, and project routes returned genuine 404 responses.
- GET smoke checks returned 200 for `/`, `/courses`, `/courses/html`, a real HTML lesson, `/projects`, `/exercises/html`, `/skills`, `/glossary`, `/community`, and `/admin`.
- GET checks returned 404 for invalid course, lesson, and quiz routes.
- A migrated published project route, `/projects/personal-portfolio-website`, returned 200.
- No `localhost:8000`, `127.0.0.1:8000`, API environment variable, database environment variable, or Redis environment variable remains in the active `apps/platform` runtime/configuration.

The old “Page not found” problem was caused by missing alias/resource routes and legacy API-dependent lookup assumptions. The active platform now uses static repositories and preserves 404 behavior only for unknown resources.
