# Test Report

> Historical test snapshot. Commands now run from `frontend/`; see
> [FINAL_FRONTEND_PERFORMANCE_REPORT.md](../FINAL_FRONTEND_PERFORMANCE_REPORT.md)
> for current results.

All commands ran from `apps/platform` after backend removal.

| Command | Result |
|---|---|
| `npm ci` | PASS; 107 packages installed |
| `npm run lint` | PASS; 181 files, 0 violations |
| `npm run typecheck` | PASS |
| `npm run test` | PASS; 7,651 passed, 0 failed; 7,598 lesson routes |
| `npm run content:validate` | PASS; 50 courses, 1,838 modules, 7,598 lessons |
| `npm run phase12:validate` | PASS; 0 errors, 16 known warnings |
| `npm run offline:validate` | PASS; 50 courses, 0 errors |
| `npm run seo:validate` | PASS; 0 errors, 6 known duplicate-route warnings |
| `npm run test:a11y` | PASS static checks |
| `npm run test:e2e` against production server | PASS; 12/12 routes |
| `npm run phase12:routes` | PASS; 7,709/7,709 routes, invalid 404 checks PASS |

No test required FastAPI, PostgreSQL, Redis, Docker, or backend credentials.
