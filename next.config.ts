import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/blog",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // output: 'export' is enabled only for production builds
  // Run: NEXT_EXPORT=true npm run build
  ...(process.env.NEXT_EXPORT === "true" ? { output: "export" } : {}),
};

export default nextConfig;
