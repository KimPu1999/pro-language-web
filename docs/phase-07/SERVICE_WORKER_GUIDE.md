# Service worker guide

Cache version names are `codemaster-app-shell-v1` and `codemaster-static-assets-v1`. Install precaches `/offline`, `/downloads`, `/dashboard`, the manifest, and icon assets. Navigation uses network-first with `/offline` fallback. Fingerprinted Next assets use cache-first. `SKIP_WAITING` is available through the update notification.

Development service-worker state is visible through the update notification when a waiting worker exists. Clear the site registration/cache when testing a new worker lifecycle.
