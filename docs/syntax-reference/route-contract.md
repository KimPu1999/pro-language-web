# Route contract

- `/courses/[courseSlug]/syntax` lists only published static references for the course.
- `/courses/[courseSlug]/syntax/[syntaxSlug]` renders one full reference and its five examples.
- Lesson Syntax tabs resolve `syntax_reference_ids` from the same static catalog.
- Invalid course or reference slugs return the framework 404 page.
