# Content Reconciliation Report

## Result: BLOCKED for backend deletion

The static export is internally consistent: stable course/module/lesson relationships validate, duplicate route handling is documented, and the published content audit has no errors. However, the live PostgreSQL source was not available for an authorized dump or direct comparison during this pass. Backend Python curriculum sources and migration history remain in the repository, so equal static counts cannot establish complete source reconciliation.

No content was deleted. Backend removal must remain blocked until an authorized source snapshot or verified repository export is reconciled by stable IDs and normalized content hashes.
