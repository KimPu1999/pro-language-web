# Test report

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run content:validate` | Pass: 50/1,838/7,598; no errors |
| `npm run content:audit` | Pass |
| `npm run content:generate-offline` | Pass: 50 manifests |
| `npm run offline:validate` | Pass |
| `npm run performance:audit` | Pass: repository audit only |
| `npm run build` | Pass: 7,766 static pages generated |
| Production route smoke test | Pass: manifest, offline manifest, service worker, and Python package returned HTTP 200; version/hash verified |
| Unit tests | Not configured in `apps/platform` |
| Playwright E2E | Not configured in `apps/platform` |
| Browser offline/device verification | Not run |

The separate legacy `frontend` workspace has test dependencies, but its app is not the Phase 05/06 `apps/platform` target and was not modified.
