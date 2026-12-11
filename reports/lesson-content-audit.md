# Lesson content audit

Generated: 2026-12-11T01:43:17.742Z

## Scope

Scanned the canonical static export at `apps/platform/content/courses/**`, including course metadata, module indexes, every referenced lesson JSON file, English/Burmese bodies, embedded code examples, exercises, quizzes, syntax IDs, and project links. Historical reports and generated example catalogs were not counted as lessons.

## Measured results

| Metric | Result |
|---|---:|
| Courses | 50 (50 published) |
| Modules | 1838 |
| Lessons | 7598 |
| Exact duplicate lesson groups | 3 |
| Exact duplicate lesson records in groups | 6 |
| High-similarity pairs (90–99.99%) | 119 |
| Near-duplicate/review pairs (75–89.99%) | 0 |
| Missing English fields | 0 |
| Missing Burmese fields | 164 |
| Generic placeholder lessons | 204 |
| Incorrect code-example language flags | 0 |
| Course/module/lesson graph errors | 3 |

## Findings

- Exact and section-level duplicate groups are listed in [duplicate-lessons.json](./duplicate-lessons.json).
- Every candidate at or above 75% normalized word-set Jaccard similarity is listed in [lesson-similarity.csv](./lesson-similarity.csv); code fences are excluded from the automatic educational-text comparison.
- Burmese presence, length heuristics, repeated translations, and section coverage are listed in [translation-audit.json](./translation-audit.json).
- Missing fields, generic generated prose, and code-language flags are listed in [missing-content.json](./missing-content.json).
- Graph errors include duplicate IDs, duplicate course-scoped slugs, missing lesson files, and invalid JSON.

## Root-cause review

The runtime route resolves a course by slug, reads that course's `modules.json`, finds the requested lesson by slug, and loads the referenced `content_file`; the audit validates this same mapping. The frontend keeps the selected lesson keyed by `lesson.id` and resets lesson-local state when the ID changes. Any confirmed mapping/routing issue appears under graph errors; content-quality duplicates are reported separately and are not rewritten automatically.

## Recommendation

Review the exact/near duplicate groups and generic placeholder items for educational rewriting. Preserve valid shared syntax and code examples unless the comparison identifies repeated explanatory prose or a language mismatch.

## Final status

**FAIL** — measured audit completed; see the JSON/CSV detail files for affected IDs, slugs, course names, and source paths.
