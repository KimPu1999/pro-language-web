# Environment configuration

Required public production setting:

```env
NEXT_PUBLIC_SITE_URL=https://your-real-domain.example
NEXT_PUBLIC_APP_NAME=CodeMaster Academy
NEXT_PUBLIC_DEFAULT_LOCALE=en
NEXT_PUBLIC_INDEXABLE=true
```

`NEXT_PUBLIC_*` values are public. Do not put credentials in them. The legacy `API_INTERNAL_URL` rewrite remains for compatibility with existing backend-backed routes; the public static learning build does not require FastAPI/PostgreSQL for content generation. See the root `.env.example` for the complete audited environment list.
