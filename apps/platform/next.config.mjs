const api = process.env.API_INTERNAL_URL || "http://127.0.0.1:8000";
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Content-Security-Policy", value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; worker-src 'self' blob:; manifest-src 'self'" },
];
if (process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")) securityHeaders.push({ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" });
export default { async rewrites(){ return [{source:"/api/:path*",destination:`${api}/api/:path*`},{source:"/media/:path*",destination:`${api}/media/:path*`}]; }, async headers(){ return [{ source: "/(.*)", headers: securityHeaders }]; } };
