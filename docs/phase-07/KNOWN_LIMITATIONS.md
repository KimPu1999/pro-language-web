# Known limitations

- Offline reader currently renders downloaded lesson text and does not yet reuse the full public lesson block renderer.
- Quiz attempts/scoring, project milestones, notes, bookmarks, and lesson progress remain local through existing Phase 05 stores but are not fully wired into the new offline reader UI.
- Exercise execution remains manual/HTML-CSS preview as previously implemented; no runtime is claimed offline.
- Pause/resume restarts a package request; byte-range and per-asset checkpoints are future work.
- The service worker does not cache all Next.js RSC/prefetch requests and cannot make every public route offline.
- No Lighthouse, Playwright, physical-device, or Vercel deployment result is claimed.
