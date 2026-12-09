# Final go/no-go checklist

## Green in this workspace

- Content, offline manifests, SEO source validation, TypeScript, and production build pass.
- Metadata, canonical, sitemap, robots, JSON-LD, OG fallback, CSP, CI, and security workflow are implemented.
- Legacy backend source, public deep links, PWA storage, learner progress, and Admin Studio were preserved.

## Pending before production go

- Set and verify the real HTTPS `NEXT_PUBLIC_SITE_URL`.
- Run network-enabled dependency/secret scans.
- Configure Vercel project root and protected preview settings.
- Verify deployed response headers, sitemap, robots, metadata, PWA, offline downloads, and representative routes.
- Run Lighthouse, axe-core, Playwright, manual keyboard/screen-reader, mobile, and dark/light checks.
- Resolve or explicitly accept the three duplicate lesson slugs.
- Configure domain/DNS/Search Console only with authorization.
