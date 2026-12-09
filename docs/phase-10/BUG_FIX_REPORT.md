# Bug Fix Report

Date: 2026-12-09

This document is generated from the Phase 10 repository audit. It reports verified repository evidence only; browser, production, and live-database claims are not inferred.

| ID | Severity | Root cause | Fix | Verification |
|---|---|---|---|---|
| PH10-001 | High | Dashboard treated a lesson UUID as a course slug | Server now passes a stable lesson-id to canonical lesson URL map | Phase 10 typecheck + 7,598 route relationship tests |
| PH10-002 | Medium | No public global search route | Added a lazy-loaded summary-only static index, local notes/bookmarks, filters, recent history, highlighting, and keyboard navigation | Typecheck + production build + route smoke |
| PH10-003 | Medium | Homepage showed only two content grids | Added actual catalog stats, offline/local-data explanation, Algorithm Lab link, learning cards, and FAQ | Typecheck + production build + route smoke |
| PH10-004 | Low | Next.js inferred a parent workspace root from multiple lockfiles | Declared the platform output tracing root explicitly | Clean production build |
