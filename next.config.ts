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
    // Every optimized picture is fetched once per width from Storage, and that is the
    // project's cached egress. Uploads get a new name each time (ImageUpload), so a long
    // TTL never shows a stale picture: a changed picture needs a new file name.
    minimumCacheTTL: 2678400, // 31 days
    // Originals are about 1080px wide and nothing shows wider than 560 CSS px, so the
    // default 750, 2048 and 3840 widths only cost extra fetches of the same file.
    deviceSizes: [640, 828, 1080, 1200, 1920],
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
