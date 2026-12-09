# Security headers

`next.config.mjs` now adds X-Content-Type-Options, strict-origin referrer policy, DENY framing, Permissions-Policy, and a functional CSP without `unsafe-eval`. `unsafe-inline` remains necessary for the existing inline theme bootstrap and Next runtime behavior; review a nonce strategy before tightening it further. HSTS is emitted only for a configured HTTPS Vercel production deployment.

Header behavior still needs an HTTPS production response check.
