# Syntax reference system

The syntax reference is a static, course-scoped content system. The generator discovers the published course catalog, preserves legacy lesson-linked records, and writes a lightweight `syntax/index.json` plus one detail JSON file per reference. The inventory is intentionally evidence-based: it reports the installed published records and does not claim unlimited coverage of a third-party ecosystem.

The frontend reads these files at build time. It does not call a syntax API. Routes are `/courses/[courseSlug]/syntax` and `/courses/[courseSlug]/syntax/[syntaxSlug]`.

Catalog pages load index metadata only; dedicated detail pages and lesson Syntax tabs load full reference records. Catalogs support search across metadata, A–Z and symbol navigation, category/type filters, A–Z/Z–A sorting, grid/list/table views, configurable columns and pagination. Dedicated pages provide compact example selection and previous/next navigation.

Generated examples are intentionally marked `verification_status: "unverified"` and `review_status: "generated-needs-review"`. The UI shows the verification steps without claiming that a runtime executed the code. Run `npm run syntax:inventory`, `npm run syntax:coverage`, `npm run syntax:validate`, `npm run syntax:audit`, and `npm run syntax:verify` from `apps/platform` before promoting authored or verified records.
