# Content Backup Report

Date: 2026-12-09

All backups were created outside the repository and public directories. No database, PostgreSQL installation, Python installation, Redis installation, or Docker installation was deleted or modified.

| Backup | Verification | Result |
|---|---|---|
| Backend source archive | 401 files extracted; SHA-256 `2933fee8ed47cc7a84acbd43a47fc0a708cfc8649fd22f2ef66be91df139641e` | PASS |
| PostgreSQL public-content export archive | 7,705 files extracted; SHA-256 `830d7ff41d4a075ed27c52dc4a8c890c342cf3601b38f30d0c2ee8a4f6dd8b42` | PASS |
| Full PostgreSQL custom dump | 8,059,514 bytes; `pg_restore --list` returned 2,953 entries; SHA-256 `f1fa57e3c9156d05f681459a4ca65fccc8f7390da56dd79b9a9dc01ae26ac281` | PASS |
| Legacy frontend/admin archive | 781 files extracted; SHA-256 `60f1b41fdb63e044ddae3706b904c18388bc3dd3e78342f4bb4d4926a393fcfb` | PASS |

Private backup directory: `/private/tmp/codemaster-final-backend-removal.7BUaMs/`. It is not tracked by Git and must be retained for recovery.

Database preservation counts included 328 lesson drafts, 5 module quiz drafts, 0 learner-progress rows, 0 bookmark rows, and 0 personal-note rows. The full dump preserves these records and the two database users without exposing them in the public export.
