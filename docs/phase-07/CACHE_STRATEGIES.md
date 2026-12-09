# Cache strategies

| Resource | Strategy |
|---|---|
| Document navigation | Network first, cached response, then `/offline` |
| `/_next/static/*`, icons, manifest | Cache first with versioned cache |
| `/admin/*`, `/api/*` | Never intercepted |
| `/offline/content/*` | Not service-worker cached; verified in IndexedDB |
| External origins | Not cached |

The worker deletes old `codemaster-*` caches except the current app-shell and static namespaces. It never deletes learning data or Admin Studio data.
