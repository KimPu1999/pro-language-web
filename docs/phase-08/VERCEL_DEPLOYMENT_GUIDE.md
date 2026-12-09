# Vercel deployment guide

Create a Vercel project with repository root `apps/platform`, framework preset Next.js, install command `npm ci`, build command `npm run build`, and Node.js 22. Set `NEXT_PUBLIC_SITE_URL` to the preferred production hostname. Do not configure PostgreSQL, FastAPI, or Docker as build dependencies.

Preview deployments should keep `NEXT_PUBLIC_INDEXABLE=false` and must not be treated as production verification.
