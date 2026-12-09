# Test report

Executed in `frontend`:

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run build` — passed; Next.js generated 472 routes.
- Production HTTP smoke test — passed with HTTP 200 for `/contact`, `/terms`, `/privacy`, `/`, `/courses`, and `/courses/html`.

The repository exposes `test:unit` and `test:e2e` scripts; no additional unit/e2e run is claimed in this report. Browser visual screenshots were not fabricated.
