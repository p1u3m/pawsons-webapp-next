import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // Hide the dev "N" badge: it covers the mobile bottom nav.
  devIndicators: false,
  images: {
    // Cover pictures live in the public content-images bucket of the project.
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: "https",
            hostname: new URL(supabaseUrl).hostname,
            pathname: "/storage/v1/object/public/content-images/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
