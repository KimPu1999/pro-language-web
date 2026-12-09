# Dependency Audit Report

`apps/platform` has only Next.js, React, React DOM, and lucide-react as runtime dependencies. TypeScript, Tailwind, PostCSS, and type packages are development dependencies. No axios, React Query, SWR, or API client package is present.

`npm audit --audit-level=high` could not reach `registry.npmjs.org` in this environment (`ENOTFOUND`). CI remains the authoritative network-enabled audit.
