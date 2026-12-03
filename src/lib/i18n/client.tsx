"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_LANG, translator, type Lang } from "./lang";

const LangContext = createContext<Lang>(DEFAULT_LANG);

/** Set once by the root layout from the page's [lang] segment. */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/**
 * The address as the visitor sees it (/houses), not the language folder the proxy rewrote it to
 * (/th/houses). usePathname gives the rewritten one while the server renders and the plain one in
 * the browser, so reading it directly makes the two disagree.
 */
export function usePagePath(): string {
  const pathname = usePathname() ?? "/";
  return pathname.replace(/^\/(th|en)(?=\/|$)/, "") || "/";
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** The page's language and its translator, in a Client Component: const { lang, tr } = useT(). */
export function useT() {
  const lang = useLang();
  return useMemo(() => ({ lang, tr: translator(lang) }), [lang]);
}

/**
 * Text in the page's language, for components shared by server and client code
 * (a Server Component may render this Client Component): <T th="ปิด" en="Close" />.
 */
export function T({ th, en }: { th: string; en: string }) {
  return useLang() === "en" ? en : th;
}
