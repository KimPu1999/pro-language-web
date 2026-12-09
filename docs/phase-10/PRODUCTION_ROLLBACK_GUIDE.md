# Production Rollback Guide

1. Keep the last known-good Vercel deployment available and promote it through the Vercel dashboard.
2. Revert the static content commit only after exporting any Admin Studio drafts and learner browser backups.
3. Do not clear LocalStorage, IndexedDB, or Cache Storage as a rollback step.
4. If a service-worker update is faulty, serve the prior build, allow the old worker to activate, and verify offline data before publishing a new worker.
5. Re-run content validation, typecheck, build, and route smoke tests before release.
