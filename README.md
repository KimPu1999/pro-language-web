# CodeMaster Academy

CodeMaster Academy is a frontend-only programming learning platform. Published course content is bundled in `frontend/content`; learner progress, notes, bookmarks, exercise drafts, offline downloads, and Admin Studio drafts stay in browser storage.

## Architecture

- Next.js 15, React 19, TypeScript, Tailwind CSS.
- Static course/module/lesson repositories under `frontend/lib/static-content`.
- Browser-only learner state in LocalStorage and IndexedDB.
- Local Admin Studio under `frontend/app/admin`.
- PWA/offline packages generated from the published static content.
- No required FastAPI, PostgreSQL, Redis, Docker service, API proxy, or online authentication.

The obsolete backend and legacy platform/admin application trees have been removed. `frontend/` is the only application and the only deployment target. The active application has no required database, Redis, Docker, or online-authentication dependency.

## Requirements and quick start

- Node.js 22+
- npm 10+

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. No database or backend process is required.

## Verification commands

```bash
cd frontend
npm run typecheck
npm run content:validate
npm run content:audit
npm run content:generate-offline
npm run offline:validate
npm run seo:validate
npm run seo:audit
npm run build
```

`npm audit --audit-level=high` runs in CI with registry access. A local audit may be blocked by network/DNS policy.

## Content workflow

Published content lives in `frontend/content/courses`. Course and lesson routes read the generated indexes and preserve stable course/module/lesson IDs. Use the local Admin Studio to create drafts, revisions, validation reports, backups, and JSON publishing packages. A browser cannot commit or push a Git change; review exported packages before publishing them through Git.

## Local learner data and recovery

The learner workspace is intentionally local and is not a secure online account. Do not enter passwords. Use Settings → Data to export/import learner data, and Admin Studio → Backup to export/import authoring drafts and revisions separately. Browser storage can be cleared or evicted, so keep backups outside the browser.

## Deployment

The intended deployment is the `frontend` Next.js app on Netlify. The repository includes `netlify.toml` with `frontend` as the base directory and `.next` as the publish directory. Set only:

```env
NEXT_PUBLIC_APP_NAME=CodeMaster Academy
NEXT_PUBLIC_SITE_URL=https://your-domain.example
NEXT_PUBLIC_DEFAULT_LOCALE=en
NEXT_PUBLIC_INDEXABLE=true
```

Do not place secrets in `NEXT_PUBLIC_*` variables. Verify the production build, sitemap, robots file, PWA assets, offline content, and browser storage on the deployed origin. Browser storage does not automatically migrate between localhost, a Vercel preview URL, and a custom domain.

## Known limitations

- Local learner and Admin Studio data is not synchronized between browsers or users.
- Secure online authentication, server-issued certificates, remote challenge grading, job listings, and mail delivery are not part of the frontend-only build.
- Code examples are educational content; arbitrary server-side code execution is disabled.
- SEO validation currently reports six known duplicate jQuery content routes that are omitted from the sitemap.
- The build reports a Next.js workspace-root warning because the repository contains multiple lockfiles.

See [docs/backend-removal/FINAL_BACKEND_REMOVAL_REPORT.md](docs/backend-removal/FINAL_BACKEND_REMOVAL_REPORT.md) for the final removal evidence and [docs/backend-removal/FINAL_GO_NO_GO.md](docs/backend-removal/FINAL_GO_NO_GO.md) for the release decision.

For the current frontend-only performance, API cleanup, content-integrity, responsive, and production-build results, see [docs/FINAL_FRONTEND_PERFORMANCE_REPORT.md](docs/FINAL_FRONTEND_PERFORMANCE_REPORT.md).
