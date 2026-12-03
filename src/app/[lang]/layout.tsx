import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/navigation/site-frame";
import { isLang, LANGS, translator } from "@/lib/i18n/lang";
import { getLang } from "@/lib/i18n/server";
import "../globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Every page is built in Thai and in English; the proxy picks one from the visitor's cookie. */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const tr = translator(await getLang());
  return {
    title: {
      default: "Pawsons | A little place to be you",
      template: "%s | Pawsons",
    },
    description: tr(
      "พักสักนิด ทำความรู้จักตัวเอง และพบเพื่อนตัวน้อยในโลกของ Pawsons",
      "Take a little break, get to know yourself, and meet small friends in the world of Pawsons.",
    ),
    icons: { icon: "/logos/Logo_main.svg" },
  };
}

// No dynamicParams = false here: Next applies it to every page below, so new products and posts
// would 404 until a rebuild. The proxy always adds th or en; anything else is not a page.
export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  if (!isLang((await params).lang)) notFound();
  return <SiteFrame lang={await getLang()}>{children}</SiteFrame>;
}
