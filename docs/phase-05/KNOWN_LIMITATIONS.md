# Known limitations

- Quiz correct-answer keys are absent from the verified export; review mode stores attempts without scores.
- No standalone project dataset exists; projects are derived from real project-like lesson records and do not claim submissions/downloads.
- Only three algorithm visualizers are implemented.
- Code execution is not implemented for JavaScript, TypeScript, Python, SQL, HTML/CSS, or compiled languages; all exercises are manual practice.
- Lesson completion control was not added to the existing one-line reader markup in this pass; the shared storage helper is ready, while exercise/project progress is active.
- No Playwright/Vitest scripts exist in the platform package, so browser/unit tests were not falsely marked as passed.
