# Test Report

Validation results:

- Java strict validator: pass (`0 errors`, `0 warnings`, complete=true).
- Repository content validator: pass (50 courses, 1,838 modules, 7,598 lessons).
- Repository example validator: pass (45,700 lesson examples, 1,000 course examples).
- Repository syntax validator: pass (270 references, 1,350 examples).
- Frontend lint: pass.
- Frontend typecheck: pass.
- Frontend unit tests: pass (2 files, 10 tests).
- Production frontend build: pass (742/742 static pages).
- `git diff --check`: pass.

Java 25 compiler/runtime, Maven, Gradle, Spring Boot, database, concurrency and integration tests were not run because the local toolchain is Java 19.0.2; they are not marked passed.

