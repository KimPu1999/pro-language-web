# Draft storage

Drafts use IndexedDB database `codemaster-admin-studio`, version `1`, with stores for drafts, revisions, settings, and validation reports. If IndexedDB is unavailable, the implementation falls back to localStorage key `codemaster-admin-fallback-v1`. Records are browser-local and device-local.
