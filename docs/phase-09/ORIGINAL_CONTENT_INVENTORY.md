# Original Content Inventory

The repository contains two relevant source families: the published static export in `apps/platform/content` and historical backend/migration sources under `backend/` and `migration/`. The available local repository does not prove that a live PostgreSQL database is accessible or that every historical backend record has a one-to-one static export.

The static export inventory is generated from the actual JSON files by `npm run phase09:audit` and is stored in [content-inventory.json](../../reports/phase-09/content-inventory.json).

Backend source files remain retained as an archive candidate. No destructive deletion was performed.
