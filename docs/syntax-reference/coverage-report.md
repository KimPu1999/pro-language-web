# A–Z reference expansion report

The installed published catalog currently contains 50 published courses, 270 indexed reference records, and 1,350 reference examples. Every indexed record has five examples and passes the structural validator.

This is content completeness, not ecosystem completeness. The course data does not declare a version for most technologies, and all generated examples are currently `unverified`; the coverage report therefore keeps technical verification at zero rather than fabricating runtime results. Translation coverage is also reported separately.

The new `syntax:inventory` report records course technology, declared-version availability, categories, reference types, symbol entries, and five-example counts. `syntax:coverage` records authored-field completeness, five-example coverage, verified examples, and translated examples per course. These reports are written under `reports/syntax/`.

The catalog and detail UI now support the complete installed inventory rather than truncating it: searchable metadata, symbols, A–Z navigation, category/type filters, A–Z/Z–A sorting, grid/list/table views, one/two/three-column grids, page-size controls, pagination, compact example navigation, related references, and previous/next detail links.

Records that are not yet backed by a declared course version, authored source scope, Myanmar localization, or retained runtime output remain visibly reviewable rather than being labelled fully authoritative or verified.
