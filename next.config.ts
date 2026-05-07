import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/jaeger-dashboard",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
