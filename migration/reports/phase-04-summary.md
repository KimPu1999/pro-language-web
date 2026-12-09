# Phase 04 — Static Lesson Reader

## Result

Phase 04 public lesson reading is implemented on top of the verified Phase 02/03 export. The reader now loads lesson content, navigation, code examples, public starter exercises, EN/MM preference, reading settings, and media metadata statically. Course reading, locale preference, and syntax-reference UI no longer call lesson, syntax, auth, or locale APIs.

## Verified content

- 50 published courses
- 1,838 modules
- 7,598 published lessons and lesson files
- 16,528 code examples
- 787 public exercises
- 7,564 quizzes retained as server-graded metadata; answer keys are not rendered
- 24 lesson syntax-reference IDs, but 0 matching public syntax-reference records
- 20 Mermaid blocks, 0 math blocks, and 0 lesson image/media references
- Content integrity audit found 0 forbidden private-field hits

## Reader work completed

- Static `getLessonBySlug`, course learning structure, code-example, media, syntax-ID, and previous/next loaders.
- Structured lesson rendering for headings, inline emphasis/code/links, lists, quotes, tables, callouts, code fences, Mermaid source, and safe media URLs.
- Copyable code examples with supplied description/expected-output/verification text preserved.
- Public exercise descriptions and starter code shown; private tests and expected answers remain hidden.
- Browser-local EN/MM preference replaces `/api/v1/auth/me` and `/api/v1/me/locale`.
- Responsive curriculum sidebar, breadcrumbs, font scale, theme, focus mode, and accessible controls retained.

## Validation

- `npm run typecheck`: pass
- `npm run build`: pass
- 7,668 static pages generated: 50 course routes and 7,598 lesson routes.
- Public course-reader API audit: no references.

## Known limitations

- The verified Phase 02 export does not contain standalone syntax-reference records. The app therefore exposes a static empty reference loader and truthful empty state; it does not fabricate entries or restore the API dependency.
- Mermaid is preserved as accessible source because this app has no approved static Mermaid renderer dependency. Full diagram rendering belongs in a later controlled change.
- Grammar-level syntax highlighting and browser E2E were not added in this phase.
- Progress, enrollment, completion, and server-graded quiz interaction remain deferred to Phase 05.

Phase 04 stops here; no Phase 05 work was performed.
