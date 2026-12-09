# Learn-Coding Phase 01 architecture report

Audit date: 2026-12-09. Scope: migration safety and inventory only. No course,
module, lesson, student, or database rows were changed.

## Applications

`apps/platform` is the selected canonical public frontend for the migration.
It is a focused Next.js App Router application with public course, lesson,
project, challenge, career, syntax, and verification routes. Its package has
no server-side database client. `apps/admin` is a separate protected editorial
frontend and remains out of the public static export.

`frontend` is the older, much larger public/product frontend. It contains
student dashboards, authentication, progress, code workspaces, labs,
collaboration, marketplace, admin, and other authenticated features. It has a
large API client surface and must be treated as a legacy feature inventory,
not silently discarded. The generated API matrix records those dependencies.

`backend` is the FastAPI application and the source of truth for PostgreSQL
models, Alembic migrations, publishing boundaries, protected APIs, and private
student state. It remains intact for this phase.

## Content source of truth

The audited relationship chain is `Course → CourseModule → Lesson`, with
`LessonQuiz`, `QuizQuestion`, `CodeExample`, `CodingExercise`,
`LessonContentDraft`, `LessonRevision`, `SyntaxReference`, and
`ProjectCourseLink` attached where present. The inventory preserves database
IDs, canonical slugs, module order, lesson order, publication flags, and draft
presence.

## Migration boundary

Published course metadata, published lesson bodies, public code examples, and
quiz questions without answer keys are exportable to static JSON. Enrollment,
progress, authentication, submissions, protected admin data, lesson drafts,
revision history, hidden tests, and quiz answers remain backend/private data.
The public exporter enforces this boundary in code and `verify_content.py`
checks for protected field names.

## URL strategy

Existing public patterns are retained: `/courses/{slug}`,
`/courses/{slug}/learn/{lessonSlug}`, `/courses/{slug}/syntax/{referenceSlug}`,
and `/projects/{slug}`. The route inventory is generated from
`apps/platform/app`; route validation against deployed output is a Phase 02
task after static generation is wired.

## Backup and recovery

A current custom-format PostgreSQL backup was created outside the repository
and validated with `pg_restore --list`. Recovery procedure: create a new
isolated PostgreSQL database, run `pg_restore --exit-on-error --no-owner
--dbname=<isolated-db> <backup>`, run the inventory and relationship checks
against that isolated database, then remove the isolated database only after
verification. Production is never used as the restore target.
