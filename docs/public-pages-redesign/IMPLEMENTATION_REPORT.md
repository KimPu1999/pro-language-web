# Public pages redesign — implementation report

Implemented the frontend-only redesign for `/contact`, `/terms`, and `/privacy`.

- Added a shared `public-legal-pages.tsx` component with localized English/Myanmar UI and legal copy.
- Added unique route metadata for all three pages.
- Reused the existing shared header, footer, theme provider, language provider, and semantic pastel tokens.
- Added functional table-of-contents anchors, mobile collapse, draft/legal-review notices, and contact links.
- Added reviewable course/lesson issue links that pass only public course/module/lesson context to Contact.
- Preserved existing course, module, lesson, progress, and preference routes.

No separate backend, database, queue, or new external service was introduced.
