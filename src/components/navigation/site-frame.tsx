import { CollectProvider } from "@/components/collect/collect-provider";
import { HideOnAdmin, HideOnHome } from "@/components/navigation/hide-on-admin";
import { SiteShell } from "@/components/navigation/site-shell";
import { SiteFooter } from "@/components/site-footer";
import { LangProvider } from "@/lib/i18n/client";
import { translator, type Lang } from "@/lib/i18n/lang";
import { ROOM_BOOT_SCRIPT } from "@/lib/quiz-result";

/**
 * The whole page around the content: <html>, the skip link, the bars and the footer. The root
 * layout and the global not-found page (which skips the layout) both draw it.
 */
export function SiteFrame({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const tr = translator(lang);
  return (
    // The room boot script below may set data-room before React hydrates (src/lib/quiz-result.ts).
    <html lang={lang} suppressHydrationWarning>
      <head>
        {/* Marks <html data-room> before paint when this browser has a quiz result, so the home
            page opens on the room without the quiz invitation flashing first. It lives here, not
            on the home page: the root layout renders once on the server and never again in the
            browser, and React will not run (and warns about) a <script> it renders on the client. */}
        <script dangerouslySetInnerHTML={{ __html: ROOM_BOOT_SCRIPT }} />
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
          {tr("ข้ามไปเนื้อหา", "Skip to content")}
        </a>
        <LangProvider lang={lang}>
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
        </LangProvider>
      </body>
    </html>
  );
}
