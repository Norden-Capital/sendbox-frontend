import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: false,
  },
  // Pages that became a part of Admin.
  redirects: async () => [
    { source: "/users/:rest*", destination: "/admin", permanent: false },
    { source: "/activity", destination: "/admin/log", permanent: false },
  ],
  // The pictures of our emails. Several frames show the same one, and without this
  // each of them asks again whether it is new. A changed picture gets a new name.
  headers: async () => [
    {
      source: "/email/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
    },
  ],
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
