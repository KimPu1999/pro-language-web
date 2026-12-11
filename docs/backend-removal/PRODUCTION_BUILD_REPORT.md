# Production Build Report

> Historical migration snapshot. The current build generated 11,973 pages from
> `frontend/`; see [FINAL_FRONTEND_PERFORMANCE_REPORT.md](../FINAL_FRONTEND_PERFORMANCE_REPORT.md).

`npm run build` passed after `npm ci` and after removal of `backend/`.

- Next.js: 15.5.29
- Static pages generated: 7,781/7,781
- Published course pages: 50
- Published lesson pages: 7,598
- Published project templates: 13 (plus 1,467 derived project lesson entries)
- Build type/lint checks: passed
- Vercel configuration: `apps/platform/vercel.json`
- Node requirement: `>=22`
- Database, FastAPI, Redis, Docker, and legacy API credentials: not required

Vercel readiness is configured for the existing `apps/platform` project root. The Vercel project itself was not deployed or changed.
