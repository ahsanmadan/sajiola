import type { NextConfig } from "next";

const linkedPackagesRoot = process.env.SAJIOLA_TURBOPACK_ADDITIONAL_ROOT;

const nextConfig: NextConfig = {
  ...(linkedPackagesRoot
    ? {
        experimental: {
          turbopackAdditionalRoots: {
            linkedPackages: { path: linkedPackagesRoot },
          },
        },
      }
    : {}),
  images: {
    qualities: [75, 90],
  },
};

export default nextConfig;
