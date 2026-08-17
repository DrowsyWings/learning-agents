import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app renders per-user, DB-backed state everywhere, so we opt out of
  // Next 16's cache-by-default model and control caching explicitly instead.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
