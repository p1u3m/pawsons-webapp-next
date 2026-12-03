import type { Metadata } from "next";
import NotFound from "@/app/[lang]/not-found";
import { SiteFrame } from "@/components/navigation/site-frame";
import { getRequestLang } from "@/lib/i18n/server";
import "./globals.css";

/**
 * An address no route answers (/room, /houses/zzz). The root layout lives in [lang], so Next
 * skips it here: the page draws the same frame itself, in the visitor's language, and answers 404.
 */
export const metadata: Metadata = {
  title: "Pawsons | A little place to be you",
  icons: { icon: "/logos/Logo_main.svg" },
};

export default async function GlobalNotFound() {
  return (
    <SiteFrame lang={await getRequestLang()}>
      <NotFound />
    </SiteFrame>
  );
}
