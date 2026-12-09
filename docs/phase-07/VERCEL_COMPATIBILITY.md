# Vercel compatibility

The service worker and icons are static files under `public`; the manifest and package endpoints are Next routes. The package endpoint uses the existing filesystem-backed static content and is marked Node runtime. No FastAPI, PostgreSQL, Redis, Docker, or secret is required by the public offline package workflow. Vercel deployment verification was not performed.
