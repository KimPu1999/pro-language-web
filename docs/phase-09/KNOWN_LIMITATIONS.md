# Known Limitations

- Backend source and legacy Admin app are retained because backup and source reconciliation gates are not satisfied.
- Secure online accounts, server-issued certificates, remote challenge grading, mail delivery, career listings, and database-backed verification are unavailable in the frontend-only build.
- Browser storage is origin-specific and can be cleared or evicted.
- Six duplicate jQuery content routes are intentionally omitted from the sitemap.
- Next.js reports a workspace-root warning because the repository has multiple lockfiles.
- Full accessibility, performance, responsive, browser-console, and E2E evidence is not complete.
