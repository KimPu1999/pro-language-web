# Compact lesson learning surface

## Scope

The public lesson route now uses a compact, normal-flow learning surface while preserving the existing canonical course, module, and lesson URLs.

## Changes

- Reduced the public header to 56px on mobile and retained a 64px desktop header; the page offset follows the same breakpoint.
- Kept the technology navigation in normal flow as a compact horizontal strip so it cannot cover the lesson content.
- Replaced the explanatory learning-navigation card with two compact, icon-led selectors. Search, dependent lesson filtering, Escape handling, focus restoration, and one-open-menu behavior remain unchanged.
- Reduced the breadcrumb row, lesson metadata, title spacing, action toolbar, and tab height. The generic lesson description and duplicate course/module context were removed.
- Removed the sticky reader toolbar and sticky tabs that competed with the fixed public header.
- Added local-first completion, bookmark, and last-visited persistence under `cm_learning_progress:<courseSlug>`. Server-backed progress remains used when available; unavailable anonymous APIs no longer surface the obsolete sign-in prompt.
- Kept light/dark semantic tokens and the existing reading-settings controls intact.

## Verification

- `npm run typecheck` — passed sequentially after the production build completed.
- `npm run lint` — passed with zero warnings.
- `npm run test:unit` — 10/10 passed.
- `npm run test:e2e -- tests/lesson-header-responsive.spec.ts --workers=1` — 2/2 passed.
- `npm run test:e2e -- tests/learning-navigation.spec.ts --workers=1` — 1/1 passed.
- `npm run test:e2e -- tests/lesson-experience.spec.ts` — 2/2 passed in the focused run.
- `npm run build` — passed and generated 742 pages.

The responsive test checks 320, 360, 375, 390, 414, 430, 768, 820, 1024, and 1440px widths for document and selector overflow. The 390px light-mode capture is stored at `reports/lesson-header-cleanup/lesson-390-light.png`.
