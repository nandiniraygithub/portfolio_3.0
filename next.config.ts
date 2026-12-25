import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The contact form posts to /api/contact; the Express server in backend/ handles it.
  async rewrites() {
    const backend = process.env.BACKEND_URL || "http://localhost:4000";
    return [{ source: "/api/contact", destination: `${backend}/api/contact` }];
  },
};

export default nextConfig;
