import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// Pages are prebuilt files served from a CDN, so they cannot carry a per-request nonce.
// Inline scripts are therefore allowed, and everything else is locked to this site.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://lh3.googleusercontent.com",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/photos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Addresses used by the current luxpackers.com, so old links keep working.
  async redirects() {
    return [
      { source: "/countries", destination: "/destinations", permanent: true },
      { source: "/countries/:country", destination: "/destinations/:country", permanent: true },
      { source: "/countries/:country/:package", destination: "/destinations/:country", permanent: true },
      { source: "/packages", destination: "/trips", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/profile", destination: "/account", permanent: true },
    ];
  },
};

export default config;
