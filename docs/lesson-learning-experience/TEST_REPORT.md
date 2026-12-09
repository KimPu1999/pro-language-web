# Test report

Passed verification:

- `npm run content:validate` — 50 courses, 1,838 modules, 7,598 lessons, 0 errors.
- `npm run content:audit` — pass, 0 errors.
- `npm run typecheck` — pass.
- `npm run lint` — pass.
- `npm run test:unit` — 10 tests passed in 2 files. Vite emitted its existing config-loader warning.
- Focused lesson Playwright suite — 2 tests passed: tab/copy behavior and persisted reading settings/mobile overflow.
- Complete `npm run test:e2e` — 11 tests passed, including the existing curriculum/smoke tests, the two lesson tests, and all responsive checks.
- Responsive suite — 3 tests passed, 135/135 route-width records clean.
- `git diff --check` — pass.

The focused browser tests use the repository’s Playwright Chrome configuration because the in-app browser runtime was not exposed in this execution environment.
