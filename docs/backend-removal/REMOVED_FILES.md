# Removed Files

> Historical migration snapshot. The current consolidation additionally removed
> `apps/platform`, `apps/admin`, and the empty `apps/` directory. See
> [FINAL_FRONTEND_PERFORMANCE_REPORT.md](../FINAL_FRONTEND_PERFORMANCE_REPORT.md)
> for the final-state inventory.

The verified obsolete application backend was removed from the active repository:

- `backend/` — 355 tracked FastAPI/SQLAlchemy/Alembic source, migration, test, Docker, environment-example, and startup/configuration files.
- Backend PostgreSQL/Redis/Docker runtime configuration and dependency manifests contained within `backend/`.

The following were intentionally not removed from the historical backup scope:

- The original PostgreSQL database and local system installations.
- Educational content already migrated to `apps/platform/content`.
- `frontend/` and `apps/admin/`; they are retained as historical migration trees because broad deletion of those legacy applications was not approved by the safety gate. Their private archive is recorded in `CONTENT_BACKUP_REPORT.md`.

Active frontend dependencies now consist of the `apps/platform` Next.js package manifest and lockfile. No FastAPI, SQLAlchemy, Alembic, PostgreSQL, Redis, or Docker package is required by that app.
