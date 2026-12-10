# Test Report

- Advanced Java strict validator: 0 errors; `complete=true`; one source-curriculum warning for `PreparedStatement` absent from the English export.
- Repository content validator: pass (50 courses, 1,838 modules, 7,598 lessons).
- Repository example validator: pass (38,942 lesson examples, 1,000 course examples).
- Repository syntax validator: pass (270 references, 1,350 examples).
- Frontend lint: pass.
- Frontend typecheck: pass after the production build generated `.next/types`.
- Frontend unit tests: pass (2 files, 10 tests).
- `git diff --check`: pass.

Static content verification does not claim Java, Spring, database, Docker, or external-service execution.

