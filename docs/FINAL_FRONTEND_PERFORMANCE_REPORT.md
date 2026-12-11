# Learn-Language Frontend Performance and Production Report

Date: 2026-12-11

## Final decision

GO for the public frontend-only learning experience. The active application is
`frontend/`; `apps/admin`, `apps/platform`, and the empty `apps/` directory are
absent. Public course, module, lesson, syntax, example, and curriculum routes
build without a required backend or database.

Optional account, community, organization, and administrative screens still
contain API clients for features that are not represented by the static course
export. They are not required by public course navigation and remain clearly
separate from the frontend-only learning path.

## Root causes fixed

- Public lesson mounts requested account progress, visit, and quiz endpoints
  even though the lesson and quiz were already in static content.
- Opening lesson notes requested account notes before the user chose to open
  the optional notebook screen.
- Course and module curriculum views requested `/api/v1/me/.../progress` even
  when local browser progress was sufficient.
- `getStaticLesson()` parsed the complete course twice before rendering one
  lesson.
- Syntax index paths already beginning with `syntax/` were prefixed with
  `syntax/` a second time, producing the production Internal Server Error.
- Learning navigation lost generated module slugs when `modules.json` omitted
  them, preventing module-to-lesson navigation.

## API and data changes

Before cleanup, a public lesson could issue progress, visit, quiz, and notes
requests to a removed backend. After cleanup, public lesson/course/module
navigation uses static content and browser-local progress/bookmarks. Explicit
quiz submission remains available as an opt-in account action.

Static content lookup now reads the selected lesson and selected syntax
references only where practical. No course/module/lesson records were removed
or overwritten.

## Content integrity

The content validator passed with:

- 50 courses
- 1,838 modules
- 7,598 lessons
- 0 validation errors

English and Burmese fields, syntax references, examples, exercises, quizzes,
notes, projects, and learning progress storage remain present.

## Files changed in the final optimization pass

- `frontend/lib/static-course-content.ts`
- `frontend/lib/local-learning-progress.ts`
- `frontend/components/lesson-reader.tsx`
- `frontend/components/lesson-page.tsx`
- `frontend/components/learning/learning-navigation.tsx`
- `frontend/components/learning-sidebar.tsx`
- `frontend/components/curriculum-viewer.tsx`
- `frontend/components/notebook-page.tsx`
- `frontend/app/courses/[slug]/page.tsx`
- focused Playwright regression tests under `frontend/tests/`

Responsive layout and branding changes are recorded in the existing responsive
audit artifacts and layout files. No course content file was migrated by
replacement; the existing content remains under `frontend/content`.

## Removed and migrated items

Removed during the frontend consolidation:

- `apps/platform`
- `apps/admin`
- empty `apps/`
- obsolete backend/database/migration/configuration trees and generated caches

Required educational content remains in `frontend/content`. The final cleanup
also removed the ignored empty `frontend/.env.local` backend-base-url setting,
`.next-dev`, and TypeScript build cache artifacts. No commit or push was made.

## Verification results

- `npm ci`: passed; npm reports 9 audit vulnerabilities in the existing
  dependency graph (7 moderate, 1 high, 1 critical).
- TypeScript validation: passed.
- ESLint: passed with `--max-warnings=0`.
- Unit tests: 10 passed.
- Public lesson/API regression: passed with zero optional account API requests.
- Public course/module API regression: passed with zero optional account API
  requests.
- Curriculum navigation: 2 passed.
- Syntax reference tests: 3 passed.
- Algorithm visualizer responsive test: passed at the required matrix.
- Lesson experience and legacy execution tests: passed.
- Responsive audit: 135 viewport checks passed previously across the public
  route matrix; document width stayed within the viewport.
- `git diff --check`: passed.

## Production build

`npm run build` passed after the final API cleanup and generated 11,973 static
pages. The lesson route reports 13.1 kB route JavaScript, 155 kB first-load
JavaScript, and 103 kB shared JavaScript.

The generated production lesson route returned HTTP 200, and
`/branding/tkp.png` returned HTTP 200. The Netlify configuration uses
`frontend` as the base, `npm run build` as the command, and `.next` as the
publish directory. Vercel can use the standard Next.js build with no custom
output directory.

## Remaining limitations

- Lighthouse scores and Core Web Vitals were not collected because Lighthouse
  was not available in the local browser tooling. No target score is claimed.
- Optional account/admin/community screens still retain their legitimate API
  clients; they require a configured service for account-backed features.
- The historical backend-removal reports contain their original migration
  wording; they are marked as superseded by this report.
