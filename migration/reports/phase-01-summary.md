# Phase 01 summary

Completed on 2026-12-09 against the configured local PostgreSQL database.

The live source contains **52 courses**, **50 published courses**, **1,918
modules**, **8,004 lessons**, **7,598 published lessons**, **328 lesson draft
rows**, and **13 published projects**. The detailed course and lesson inventory
is in `course-inventory.json`; it includes IDs, slugs, ordering, content and
translation presence, code examples, exercises, quizzes, draft status,
project links, syntax references, and lesson classification.

A private 7.7 MB PostgreSQL custom-format backup was created at
`/private/tmp/learn-coding-codemaster-20261209.dump`. Its SHA-256 is
`254986068c371f1d902aaf59b5d0028c7aa372133f9d01f1ac7e7d4d8190ee7d`, and
`pg_restore --list` reports 2,953 archive entries. The dump is outside Git and
was not restored over production.

The static export contains published public content only. It omits draft
content, credentials, personal data, hidden tests, quiz answers, admin data,
and system secrets. `verify_content.py` completed successfully on the export.

The earlier committed reports are stale relative to this snapshot: they record
54 or 56 courses and smaller curriculum totals. They remain unchanged for
historical traceability; Phase 01 uses the live inventory and records the
discrepancy in the manifest.

The next migration gate is an isolated restore drill, followed by asset URL
validation and a reviewed decision for each authenticated API dependency.
