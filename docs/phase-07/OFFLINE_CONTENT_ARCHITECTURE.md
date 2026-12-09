# Offline content architecture

`npm run content:generate-offline` creates `public/offline/manifest.json` from published static JSON. Each course has a version hash, stable course/module/lesson IDs, language metadata, estimated source bytes, and a package URL. `/offline/content/[courseSlug]` assembles the real course, modules, and lesson JSON on request.

The download manager verifies the package schema and SHA-256 package hash before activation. The current repository contains both English and Myanmar fields where supplied; it does not invent missing Myanmar translations.
