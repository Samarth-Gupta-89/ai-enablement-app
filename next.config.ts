import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Off: every page depends on the signed-in user.
  cacheComponents: false,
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
