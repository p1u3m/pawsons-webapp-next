import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the dev "N" badge: it covers the mobile bottom nav.
  devIndicators: false,
};

export default nextConfig;
