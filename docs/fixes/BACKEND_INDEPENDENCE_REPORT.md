# Backend independence report

The active `apps/platform` app has no FastAPI rewrite, PostgreSQL client, Redis client, or runtime backend API dependency. Course, module, lesson, exercise, quiz, project, career workspace, and Admin Studio routes use static repositories and browser storage.

The repository still contains `backend/` and the historical `frontend/` app with API clients by design, as documented in the root README. Those trees were not started or required for the verified `apps/platform` build. Educational examples may still contain backend URLs; they are content, not runtime dependencies.
