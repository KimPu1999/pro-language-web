# Production architecture

`apps/platform` is a Next.js 15.5.29 App Router application using static JSON content. Published course and lesson pages are statically generated; browser-only progress, downloads, Admin Studio drafts, and account-backed legacy features remain client-side or dynamic.

The selected deployment mode is standard Next.js on Vercel, not `output: "export"`. This preserves route metadata, dynamic legacy compatibility, offline package routes, and future preview workflows. The public learning catalog does not require a database during the static build.
