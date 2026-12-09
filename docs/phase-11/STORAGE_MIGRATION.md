# Storage Migration

New keys are versioned with `codemaster-phase11-*-v1`. Reads are defensive and fall back to empty values. A future migration should preserve existing Phase 07/08 keys rather than overwrite them.
