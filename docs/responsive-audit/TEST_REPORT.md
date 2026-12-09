# Test report

Responsive command: `npm run test:responsive`

- Public route matrix: **1 passed**, 135/135 viewport records passed.
- Catalog internal-scroll check: **1 passed**.
- Theme/locale/typography preference check: **1 passed**.
- Existing smoke E2E suite: **7 passed**.
- Unit suite: **10 passed** across 2 test files.
- TypeScript typecheck: **PASS**.
- ESLint with zero warnings: **PASS**.
- Captured screenshots: 9 route/viewport images plus the short-height mobile-menu image.
- Machine-readable evidence: `responsive-results.json`.

The first matrix run also recorded the baseline header overflow and the final run recorded zero failures after repair.

