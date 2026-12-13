import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/blog",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Static export for Firebase Hosting. `npm run build` sets NEXT_EXPORT.
  ...(process.env.NEXT_EXPORT === "true" ? { output: "export" } : {}),
};

export default nextConfig;
