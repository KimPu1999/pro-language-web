# Syntax reference system

The syntax reference is a static, course-scoped content system. The generator reads the published course catalog, creates five reference topics for each course technology family, and writes a lightweight `syntax/index.json` plus one detail JSON file per reference.

The frontend reads these files at build time. It does not call a syntax API. Routes are `/courses/[courseSlug]/syntax` and `/courses/[courseSlug]/syntax/[syntaxSlug]`.

Generated examples are intentionally marked `verification_status: "unverified"` and `review_status: "generated-needs-review"`. The UI shows the verification steps without claiming that a runtime executed the code.
