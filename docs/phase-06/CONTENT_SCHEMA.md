# Content schema

Admin records use `AdminDraft<T>` with `id`, `contentId`, `contentType`, `schemaVersion`, `revision`, `status`, `data`, timestamps, and optional base hash. Revisions store immutable snapshots plus a content hash and change description. Current schema version is `1`.

Published course/module/lesson schemas remain the existing JSON schemas under `apps/platform/content`; no incompatible migration was applied.
