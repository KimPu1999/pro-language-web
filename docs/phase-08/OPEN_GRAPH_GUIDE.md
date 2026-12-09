# Open Graph guide

`public/og/default.svg` is the local branded 1200x630 fallback used by centralized metadata. It avoids an unavailable image-generation endpoint and is available on frontend-only hosting. Course thumbnail metadata is used only when a published record supplies one; otherwise the stable local fallback is used.

After setting the production URL, verify `/og/default.svg`, homepage previews, course previews, and lesson previews with platform-specific debuggers.
