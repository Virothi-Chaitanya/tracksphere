import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes:{"/api/companion":["./private/companion.apk"]},
  transpilePackages: ["@tracksphere/shared"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
