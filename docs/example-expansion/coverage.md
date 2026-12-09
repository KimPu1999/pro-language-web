# Current coverage snapshot

The generated dataset covers 50 published courses and 7,598 published lessons. Each lesson resolves to at least five merged examples (original authored code examples plus supplements), and each course resolves to 20 course-level examples.

The machine-readable evidence is kept in:

- `reports/examples/coverage.json`
- `reports/examples/duplicates.json`
- `reports/examples/verification.json`

At generation time, the records are intentionally reported as unverified. This is an honest content-quality boundary: the UI provides the explanation and the appropriate verification instruction, while it does not claim that every language or scenario was executed in the browser.
