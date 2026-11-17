import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/__school/v15/_next/:path*", destination: "/__reference/_next/:path*" },
        { source: "/_next/:path*", destination: "/__reference/_next/:path*" },
        { source: "/favicon.ico", destination: "/__reference/favicon.ico" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  experimental: {
    agentFeedback: true,
  },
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
