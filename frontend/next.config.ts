import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep the development webpack cache separate from production builds. A
  // concurrent `next build` must not overwrite a running dev server's chunks.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // The frontend is the intended Next.js workspace. This avoids accidentally
  // selecting an unrelated lockfile from /Users/kimpu as the tracing root.
  outputFileTracingRoot: process.cwd(),
  // Course JSON is consumed while generating the published lesson pages. Do
  // not copy the 317 MB source tree into Netlify's runtime function bundle.
  outputFileTracingExcludes: {
    "/*": ["./content/courses/**/*"],
  },
};
export default nextConfig;
