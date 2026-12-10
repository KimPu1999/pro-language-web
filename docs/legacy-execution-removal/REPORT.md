# Legacy execution removal report

## Removed

- Removed the unused `InteractiveClassroom` component and its Monaco runner submission/polling UI.
- Removed generic runner client methods for language discovery, execution, cancellation, submissions, preferences, and exercise lookup.
- Removed the project workspace's remote runner state, loading/error handling, and output panel. It now provides file tabs, Copy code, expected behavior, and local-run guidance.
- Removed lab workspace creation/file/run calls from the frontend lab viewer. The workspace route now explains local practice without making an execution request.
- Removed the generic `RunnerLanguage` type and the unused runner-related imports.

## Confirmed failed request

Before cleanup, the legacy classroom handler called `POST /api/v1/runner/execute`. The local Next server reproduced the reported response:

```text
POST /api/v1/runner/execute 404
```

The handler then attempted to poll `/api/v1/runner/jobs/:id`. Neither request is made by lesson, syntax, example, project, or lab viewers after this change.

Challenge-specific run/submit remains a separate optional workflow and is not loaded by lesson examples.

## Preserved

- Authored lessons, syntax references, practical examples, expected outputs, explanations, practice tasks, completion, bookmarks, and local learning progress.
- Copy code controls and responsive code blocks.
- Browser-only HTML/CSS/JavaScript practice tools and algorithm visualizer controls.
- Local execution instructions for project and lab source.

## Verification

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run test:unit` — 10 tests passed.
- Focused cleanup/example Playwright suite — 4 tests passed.
- Lesson, syntax, example, algorithm, and cleanup Playwright regression set — 11 tests passed against the production build.
- `npm run build` — passed; 742 pages generated.
