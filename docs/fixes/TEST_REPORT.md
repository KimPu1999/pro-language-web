# Test report

Recorded results after the route fixes:

- `npm run content:validate`: PASS — 50 courses, 1,838 modules, 7,598 lessons, 0 errors.
- `npm run phase12:validate`: PASS — 0 structural errors; existing content warnings remain documented.
- `npm run phase12:test`: PASS.
- `npm run phase12:routes`: PASS — 7,709 HTTP route checks; 0 valid-route failures; invalid URLs 4/4 return 404.
- `npm run typecheck`: PASS.
- `npm run lint`: PASS — 181 files, 0 violations.
- `npm run test`: PASS — existing route/content test suite.
- Production GET smoke: PASS — 12 existing smoke routes plus 14 repaired alias/hub/course/lesson/project routes returned 200.
- `npm run test:a11y`: PASS — static accessibility checks.
- `npm run offline:validate`: PASS.

The route audit runs against a local production server and follows redirects for alias routes.
