# Known limitations

- Existing jQuery content has three duplicate lesson slugs and three related duplicate quiz paths; the current route shape cannot represent two records at the same URL. They are reported and deduplicated, not silently renamed.
- Locale is client preference, not independent crawlable locale URLs; no hreflang is emitted.
- Some legacy public pages still fetch backend APIs through preserved rewrites.
- External deployment, DNS, HTTPS, Search Console, Lighthouse, axe, and browser verification require user/account access.
- Local frontend-only progress, drafts, notes, bookmarks, and downloads remain origin-specific.
