# Test report

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run build` | pass |
| Static course/lesson route generation | pass; 7,598 lesson routes retained |
| Phase 05 route build | pass; 7,732 static pages |
| Browser E2E | not configured/not run |
| Unit test runner | not configured in `apps/platform/package.json` |
| Code execution adapters | not implemented; manual mode only |

The Next.js multiple-lockfile workspace-root warning remains and is documented in the Phase 04 reports. No unsupported execution or quiz score is reported as passing.
