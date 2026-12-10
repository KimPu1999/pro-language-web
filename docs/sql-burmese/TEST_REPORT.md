# SQL Verification Report

## Passed checks

- `node --check scripts/sql/localize.mjs`
- `node --check scripts/sql/validate-myanmar.mjs`
- SQL Myanmar validator: 40 modules, 164 lessons, 820 lesson examples, 5 references, 0 errors
- Global content validator: 50 courses, 7,598 lessons, 0 errors
- Global examples validator: 50 courses, 7,598 lesson sets, 51,904 lesson examples, 1,310 course examples, 0 errors
- Global syntax validator: 50 courses, 270 references, 1,350 examples, 0 errors
- `git diff --check`
- Existing SQL module/lesson ID regression: unchanged, 204 IDs
- Frontend lint: passed with zero warnings
- Frontend unit tests: 2 files, 10 tests passed
- Frontend TypeScript check: passed

## Runtime boundary

PostgreSQL/MySQL/SQLite/SQL Server/Oracle/MariaDB query matrices, migrations, EXPLAIN plans, benchmarks, security tests, backup/restore and application integrations require isolated database environments. Academy content does not connect to a real database, execute arbitrary SQL, mutate production data or claim runtime output without evidence.
