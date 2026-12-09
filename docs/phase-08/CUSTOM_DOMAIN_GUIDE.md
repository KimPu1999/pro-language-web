# Custom domain guide

Add the apex and/or `www` hostname in the Vercel dashboard, then use the exact DNS records Vercel displays for that project. Choose one preferred hostname, configure the alternate as a redirect, and set the same preferred HTTPS URL in `NEXT_PUBLIC_SITE_URL`.

No DNS records or domain ownership were changed in this task. Browser LocalStorage, IndexedDB, downloaded courses, and service-worker caches are origin-specific; export learner data before changing origins.
