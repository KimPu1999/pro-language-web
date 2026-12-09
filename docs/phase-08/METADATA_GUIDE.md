# Metadata guide

Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS production hostname in Vercel. `lib/seo/config.ts` validates the URL and `lib/seo/metadata.ts` creates absolute Open Graph/Twitter URLs and canonical paths. Local builds use `http://localhost:3000` only as a development fallback; production must configure the variable.

Page-level metadata should use actual content titles and descriptions. Do not add keyword stuffing or fabricated ratings, prices, authors, or dates.
