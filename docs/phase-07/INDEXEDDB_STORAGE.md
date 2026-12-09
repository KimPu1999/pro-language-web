# IndexedDB storage

Phase 07 adds database `codemaster-offline`, schema version `1`, with `manifests`, `packages`, `jobs`, `settings`, and `recoveryReports` stores. Existing `codemaster-learning-state-v1` localStorage and `codemaster-admin-studio` IndexedDB data are not reset or merged into this database.

localStorage fallback key: `codemaster-offline-fallback-v1`. Browser storage is best-effort and not a cross-device synchronization service.
