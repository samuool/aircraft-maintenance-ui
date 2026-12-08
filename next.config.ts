import type { NextConfig } from "next";

const apiBaseUrl = (process.env.API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/api/aircraft", destination: `${apiBaseUrl}/aircraft` },
      { source: "/api/aircraft/:tailId/issue", destination: `${apiBaseUrl}/aircraft/:tailId/issue` },
    ];
  },
};

export default nextConfig;
