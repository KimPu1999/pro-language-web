# Test report

Run after the color-system changes:

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run test:e2e` — passed; 1 browser smoke test.
- `npm run build` — passed; 472 routes generated.

The first smoke run exposed stale assertions for the redesigned homepage and course-card accessible name. Those assertions were updated to describe the current UI, then the test passed.
