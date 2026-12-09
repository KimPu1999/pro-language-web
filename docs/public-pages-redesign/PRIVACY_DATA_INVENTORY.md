# Privacy data inventory

Repository-backed findings used by the Privacy page:

| Area | Observed behavior | Transmission claim |
| --- | --- | --- |
| Cookies | `cm_locale`; optional auth/CSRF paths may use `cm_csrf` | Locale is browser-side; optional API behavior depends on deployment |
| LocalStorage | Theme and typography preferences (`cm_theme`, `cm_font_family`, `cm_code_font_family`, `cm_font_size`, `cm_code_font_size`) | Not automatically synced |
| IndexedDB | `codemaster-offline`, `courses` and queued `events` stores | Offline data can be sent only when an enabled sync feature uses it |
| Cache Storage | Service worker caches offline resources | Browser-managed local cache |
| External fonts | Google Fonts requests for Inter, Noto Sans Myanmar, and JetBrains Mono | Browser contacts the font provider |
| Analytics/error monitoring | No configured frontend integration found in this audit | No analytics claim is made |
| Contact | `mailto:` only when configured | User's email provider handles sending |

Browser storage is not claimed to be encrypted. Clearing site data can permanently remove local records without a backup.
