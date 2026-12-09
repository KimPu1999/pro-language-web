# Multilingual SEO

The current platform uses stable URLs with a client-selected `en`/`my` preference. It does not expose crawlable `/en` or `/my` route trees, so it does not emit nonexistent hreflang alternates or duplicate thousands of untranslated pages. `html[lang]` changes to `en` or `my` in the existing provider, and lesson content falls back to approved English when Myanmar translation is unavailable.

If independent language URLs are introduced later, add reciprocal `en`, `my`, and `x-default` alternates only after both URL variants exist and are tested.
