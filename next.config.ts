import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // hide the dark "N" dev badge, it sat on top of the sidebar
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
