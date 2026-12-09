# Content coverage report

The audit reads the published course/module/lesson export in `apps/platform/content`.

| Content | Verified count | Phase 05 use |
|---|---:|---|
| Courses | 50 | Course relationships retained |
| Modules | 1,838 | Existing lesson navigation retained |
| Lessons | 7,598 | Existing deep links retained |
| Exercises | 787 | Exercise catalog/workspace |
| Quizzes | 7,564 | Review-mode quiz catalog |
| Quiz questions | 28,625 | Review-mode question player |
| Project/capstone/assessment lessons | 1,467 | Derived project index |
| Standalone projects in verified export | 0 | No fabricated project records |
| Quiz correct-answer keys | 0 | Scoring deferred |

Exercise IDs and quiz IDs are taken from the export. Project IDs are deterministic `courseSlug:lessonSlug` keys. No existing content files were rewritten.
