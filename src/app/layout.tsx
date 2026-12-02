import type { Metadata, Viewport } from "next";
import { CollectProvider } from "@/components/collect/collect-provider";
import { HideOnAdmin, HideOnHome } from "@/components/navigation/hide-on-admin";
import { SiteShell } from "@/components/navigation/site-shell";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Pawsons | A little place to be you",
    template: "%s | Pawsons",
  },
  description: "พักสักนิด ทำความรู้จักตัวเอง และพบเพื่อนตัวน้อยในโลกของ Pawsons",
  icons: { icon: "/logos/Logo_main.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The home page's boot script may set data-room before React hydrates (src/lib/quiz-result.ts).
    <html lang="th" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/fc-mittraphap-rounded.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a
          className="fixed top-3 left-3 z-100 -translate-y-[160%] rounded-full bg-ink px-[18px] py-2.5 text-body-sm text-cream focus:translate-y-0"
          href="#main"
        >
          ข้ามไปเนื้อหา
        </a>
        <CollectProvider>
          <SiteShell>
            <main id="main">{children}</main>
            <HideOnAdmin>
              <HideOnHome>
                <SiteFooter />
              </HideOnHome>
            </HideOnAdmin>
          </SiteShell>
        </CollectProvider>
      </body>
    </html>
  );
}
