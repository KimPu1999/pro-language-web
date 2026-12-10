# Web Application Security Burmese Test Report

## Content coverage

- Web Security validator: **PASS** — 40 modules, 164 lessons, 820 lesson examples, 25 projects, 5 references, 0 errors.
- Global content validator: **PASS** — 50 courses, 7,598 lessons, 0 errors.
- Global examples validator: **PASS** — 53,808 lesson examples, 1,379 course examples, 0 errors.
- Global syntax validator: **PASS** — 270 references, 1,350 examples, 0 errors.
- Existing module/lesson IDs: **UNCHANGED** — 204 IDs before and after; all unique.

## Application checks

- `npm run lint`: **PASS** — 181 files.
- `npm test`: **PASS** — 7,651 checks, 7,598 lesson routes.
- `npm run typecheck`: **PASS**.
- `npm run build`: **PASS** — 8,051 static pages generated.
- `git diff --check`: **PASS** when using the available CommandLineTools developer path.

## Security boundary

All exercises and labs are defensive and restricted to authorized local, mock, disposable, or intentionally vulnerable educational applications. The course does not perform public scanning, credential theft, persistence, malware execution, destructive exploitation, or live privileged security-tool operations.
