# Practical example expansion

This feature adds two explicit content layers without replacing the original lesson data:

- `apps/platform/content/courses/<course>/examples/lesson-examples.json` stores supplemental records keyed by stable lesson ID. The loader merges these with the lesson's original `code_examples`.
- `apps/platform/content/courses/<course>/examples/course-examples.json` stores 20 standalone scenarios for each published course.

Every record carries a stable ID and slug, lesson/course linkage, difficulty, explanation, key concepts, practice task, execution mode, verification status, and source provenance. Conceptual records are intentionally not presented as executed code.

## Commands

Run from `apps/platform`:

```bash
npm run examples:generate
npm run examples:validate
npm run examples:audit
npm run examples:verify
```

`examples:validate` checks coverage and schema/linkage. `examples:audit` writes the coverage, duplicate, and verification reports under `reports/examples/`. `examples:verify` reports execution status; it does not invent runtime verification.

## Routes

- `/courses/[slug]/examples` — searchable, level-filtered grid/list/table library.
- `/courses/[slug]/examples/[exampleSlug]` — detail page with scenario, expected behavior, explanation, practice task, and previous/next navigation.
- The existing lesson Examples tab now uses the merged five-or-more example set.

The generated expansion is intentionally marked `unverified` until a human review or an appropriate runtime confirms it. A future content review pass can promote individual records to `reviewed` or `verified` without changing their IDs or URLs.
