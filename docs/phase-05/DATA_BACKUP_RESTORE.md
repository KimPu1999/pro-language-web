# Data backup and restore

Settings → Data exports a versioned JSON envelope containing the local learning state. Import validates the schema and merges records by stable IDs; unsupported/malformed files are rejected without changing current state. Clear-all requires confirmation.

Backups are local-device files. There is no automatic cross-device synchronization and no account upload.
