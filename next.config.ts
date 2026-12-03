import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // Hide the dev "N" badge: it covers the mobile bottom nav.
  devIndicators: false,
  // The root layout lives in app/[lang], so unknown addresses need app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Bookmarks moved from the account page to the menu.
  async redirects() {
    return [{ source: "/account/saved", destination: "/bookmarks", permanent: true }];
  },
  images: {
    // Cover and product pictures live in public buckets of the project.
    remotePatterns: supabaseUrl
      ? ["content-images", "shop-product-images"].map((bucket) => ({
          protocol: "https" as const,
          hostname: new URL(supabaseUrl).hostname,
          pathname: `/storage/v1/object/public/${bucket}/**`,
        }))
      : [],
  },
};

export default nextConfig;
