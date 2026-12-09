# Exercise system

`lib/static-content/exercises.ts` aggregates the 787 public exercises from published lessons. The catalog supports text search, course, difficulty, completion filters, pagination, and direct course filtering.

The workspace stores drafts under a stable exercise ID, autosaves with a debounce, supports reset/save draft/manual practice, and records in-progress/completed state locally. Public starter code is shown. Private test fixtures and answer fields are not rendered.

Languages without a browser execution adapter are explicitly manual practice. The current export does not provide a verified solution field, so the UI does not invent one.
