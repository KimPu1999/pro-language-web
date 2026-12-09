# Performance report

The production build completed with 103 kB shared first-load JavaScript. The largest representative route bundles reported by Next were approximately 116–117 kB first load for the course catalog and interactive libraries. Static content remains outside the homepage bundle.

No Lighthouse or field Core Web Vitals data is claimed. Targets remain LCP ≤2.5s, INP ≤200ms, and CLS ≤0.1 at the 75th percentile once real production traffic exists.
