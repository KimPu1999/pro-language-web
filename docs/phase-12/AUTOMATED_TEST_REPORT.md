# Automated test report

Recorded results:

- `npm run phase12:validate`: PASS, 0 structural errors, 16 warnings.
- `npm run phase12:test`: PASS.
- `npm run typecheck`: PASS.
- `npm run lint`: PASS, 170 files, 0 violations.
- `npm run test:e2e`: PASS against the built app on local port 3100; 12 smoke routes returned HTTP 200.
- `npm run test:a11y`: PASS for static accessibility checks.
- `npm run offline:validate`: PASS, 50 courses, 0 errors.
- `npm run seo:validate`: PASS with 6 duplicate-route warnings.
- `npm run performance:audit`: PASS as a static repository audit; browser vitals remain unmeasured.

The 16 warnings are 15 missing approved courses plus the public quiz answer-key limitation.
