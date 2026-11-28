import type { NextConfig } from "next";

// SEC-002: baseline security headers for every route. The CSP is deliberately
// limited to directives that cannot break the Next.js inline runtime scripts
// (a full `script-src` would require per-request nonces); frame-ancestors,
// base-uri and object-src are enforced via CSP, with X-Frame-Options kept for
// legacy browsers. HSTS matches the value the Vercel deployment already sends.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  // SEC-003: drop the `X-Powered-By: Next.js` fingerprint.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
