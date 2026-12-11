# Content Reconciliation

> Historical migration snapshot. The current authoritative content and build
> counts are in [FINAL_FRONTEND_PERFORMANCE_REPORT.md](../FINAL_FRONTEND_PERFORMANCE_REPORT.md).

The authorized PostgreSQL export and the frontend static export were compared by stable IDs and normalized content payloads.

| Record | Original database | Public source export | Final static platform |
|---|---:|---:|---:|
| Courses | 52 total | 50 published | 50 |
| Modules | 1,918 total | 1,838 published | 1,838 |
| Lessons | 8,004 total | 7,598 published | 7,598 |
| Code examples | 16,934 total | 16,528 published | 16,528 |
| Exercises | 2,002 total | 787 public | 787 |
| Quizzes | 8,004 total | 7,564 public | 7,564 |
| Quiz questions | 30,384 total | 28,625 public | 28,625 |
| Published project templates | 13 | 13 | 13 dedicated records + 1,467 derived lesson projects |
| Syntax-reference links | 24 | 24 | 24 IDs preserved in lesson records |
| Media assets | 0 | 0 | 0 |

Stable-ID reconciliation result: PASS for all 50 courses, 1,838 modules, and 7,598 lessons. Nested code examples, exercises, quizzes, quiz questions, and translation availability were included in the lesson payload comparison. Differences: 0; missing IDs: 0; unexpected IDs: 0.

Known scope limitations are preserved rather than hidden:

- The database contains 29 standalone syntax-reference records, all currently `draft`, plus 24 translation rows. The public export intentionally includes no standalone syntax-reference records; the 24 lesson link IDs remain in static content and the full database dump preserves the draft records.
- The database contains 42 project templates, 13 published and 29 draft, with 3 course links. The 13 published templates and 52 milestones are now exported to `apps/platform/content/projects/index.json`; the frontend exposes those records plus 1,467 derived project/capstone lesson entries. The full database dump preserves all draft project records.
- The 15 courses missing from the approved Phase 12 manifest remain documented in `docs/phase-12/`; they were not present as published rows in this 50-course public export.
