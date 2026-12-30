import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Android App Links: the Kotlin app proves it owns this domain with this file (see src/app/api/app-links).
  async rewrites() {
    return [{ source: "/.well-known/assetlinks.json", destination: "/api/app-links" }];
  },
  // The notification service worker: always the latest version, and it may only run this site's scripts.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
