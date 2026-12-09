# Automated Test Report

Date: 2026-12-09

This document is generated from the Phase 10 repository audit. It reports verified repository evidence only; browser, production, and live-database claims are not inferred.

- `npm ci`: PASS — 107 packages installed
- `npm run test`: PASS — 7,651 checks, 0 failures
- `npm run lint`: PASS — 167 source files, 0 legacy backend violations
- `npm run test:a11y`: PASS static checks; manual checks remain
- `SMOKE_BASE_URL=http://127.0.0.1:3010 npm run test:e2e`: PASS — 12/12 routes HTTP 200
- `npm run typecheck`: PASS
- Content/offline/SEO validators: PASS with six known duplicate-route warnings
- `npm audit --audit-level=high`: BLOCKED — npm registry DNS/network unavailable
