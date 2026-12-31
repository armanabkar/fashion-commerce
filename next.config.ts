import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

/**
 * If a backend is configured (DATA_SOURCE=http), allow `next/image` to
 * optimize product imagery served from that exact host (e.g. a CMS media
 * URL). Derived from BACKEND_API_URL at build/config load only — no
 * wildcard hosts are opened up.
 */
const backendImagePatterns: Array<{
  protocol: "http" | "https";
  hostname: string;
  pathname: string;
}> = (() => {
  try {
    const url = process.env.BACKEND_API_URL || process.env.API_URL;
    if (!url) return [];
    const parsed = new URL(url);
    return [
      {
        protocol: parsed.protocol === "http:" ? "http" : "https",
        hostname: parsed.hostname,
        pathname: "/**",
      },
    ];
  } catch {
    return [];
  }
})();

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  // Cache Components (stable in Next.js 16): replaces the experimental
  // `ppr` / `useCache` flags. Static shells are prerendered and dynamic
  // holes are streamed behind Suspense boundaries. Partial Prefetching
  // must be set explicitly alongside cacheComponents in Next.js 16.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Allow the dev server (HMR and other dev resources) to be reached from
  // the local network address used during testing. No effect in production.
  allowedDevOrigins: ["192.168.1.12"],
  // @heroicons/react and @headlessui/react are already optimized by default
  // in Next.js, so no experimental.optimizePackageImports override is needed.
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Only allow optimized images from our own CDN host if remote product
    // imagery is added later. "/**" matches nested paths, not just one segment.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pulver-blei.com",
        pathname: "/**",
      },
      // Host-only pattern derived from BACKEND_API_URL (see top of file);
      // empty when no backend is configured.
      ...backendImagePatterns,
    ],
  },
  async redirects() {
    return [
      {
        source: "/password",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // Local product imagery in /public/images never changes in place
        // during a deploy, so let browsers cache it for 30 days.
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
