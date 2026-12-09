# Admin Studio integration

Added `/admin/content-coverage` to the local Admin Studio navigation. It reads static course content plus the explicit Phase 12 manifest, shows course/category/status filters, displays section ratios, lists missing approved courses, and exports a JSON snapshot. It does not mutate source content or require a backend.

Existing local drafts, revisions, backup, validation, and publishing flows were preserved.
