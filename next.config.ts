import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Android App Links: the Kotlin app proves it owns this domain with this file (see src/app/api/app-links).
  async rewrites() {
    return [{ source: "/.well-known/assetlinks.json", destination: "/api/app-links" }];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
