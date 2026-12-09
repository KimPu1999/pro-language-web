# Backend Dependency Audit

## Public platform

`apps/platform/next.config.mjs` no longer defines API or media rewrites. Public core pages now use static course repositories or browser-local state. Careers, resume, portfolio, and interview pages are local-only. The only remaining `/api/` match in platform runtime source is the robots exclusion rule.

## Retained legacy material

- `backend/`: 418 source/config files after excluding the virtual environment and Python caches.
- `apps/admin`: 97 files still contain legacy API-shaped authoring code. This app is retained as historical material and is not required to build `apps/platform`.
- Educational lesson examples may still contain `/api` or database strings; those are course content and are not application requests.

Machine-readable evidence is in [dependency-audit.json](../../reports/phase-09/dependency-audit.json).
