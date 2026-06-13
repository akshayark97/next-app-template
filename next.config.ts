import type { NextConfig } from "next";

/**
 * Allow missing BLOB_BASE_URL during first-time setup — it's optional.
 */
const nextConfig: NextConfig = {
  images: {
    remotePatterns: process.env.BLOB_BASE_URL
      ? [new URL(`${process.env.BLOB_BASE_URL}/**`)]
      : [],
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
