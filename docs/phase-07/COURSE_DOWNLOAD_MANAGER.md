# Course download manager

`/downloads` lists all 50 published package manifests, estimates size, filters status, downloads with an `AbortController`, reports streamed progress, verifies the package, and stores it as available offline. Removing a package removes only downloaded content and metadata; learning state remains in the existing learner store.

Pause/resume currently restarts the package request at the asset/package boundary. Byte-range resume and per-asset checkpointing are not implemented.
