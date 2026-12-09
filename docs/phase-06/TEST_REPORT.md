# Test report

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run content:validate` | Pass: 50/1,838/7,598; no errors |
| `npm run content:audit` | Pass |
| `npm run build` | Pass: 7,758 static pages generated; existing multiple-lockfile warning remains |
| Unit tests | Not configured |
| Browser E2E | Not configured |

Manual browser interaction should be run before production release because no E2E runner is present.
