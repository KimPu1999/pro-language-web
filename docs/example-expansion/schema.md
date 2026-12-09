# Example record schema

`ProgrammingExample` is defined in `frontend/lib/types.ts`.

Required fields:

- `id`, `slug`, `course_id`, `course_slug`, `scope`, `order`, and `level`.
- Localized `title`, `objective`, and `description`.
- `language`, `explanation`, and `key_concepts`.
- `execution_mode`: `browser`, `external`, `manual`, or `conceptual`.
- `verification_status`: `verified`, `reviewed`, `unverified`, or `failed`.

Optional fields hold source code, filename, expected output/behavior, syntax notes, common mistakes, best practices, practice task, and solution. `source_provenance` distinguishes original authored examples, lesson-content supplements, and course scenarios.

The data loader keeps original `code_examples` intact. The supplemental store is an additive layer, so stable lesson IDs/slugs and existing frontend behavior remain compatible.
