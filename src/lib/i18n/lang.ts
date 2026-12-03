/** The site speaks Thai (the default) and English. Admin pages are Thai only. */
export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

/** The visitor's choice, kept for a year. The proxy reads it to pick /th/... or /en/... */
export const LANG_COOKIE = "lang";
export const LANG_COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

export function isLang(value: unknown): value is Lang {
  return value === "th" || value === "en";
}

/** Picks the Thai or English copy: tr("สวัสดี", "Hello"). */
export type Translate = (th: string, en: string) => string;

export function translator(lang: Lang): Translate {
  return (th, en) => (lang === "en" ? en : th);
}

/**
 * A database text in the chosen language: the English column when one is written,
 * otherwise the Thai. pick(lang, post.title, post.title_en).
 */
export function pick(lang: Lang, th: string, en: string | null | undefined): string;
export function pick(
  lang: Lang,
  th: string | null | undefined,
  en: string | null | undefined,
): string | null;
export function pick(lang: Lang, th: string | null | undefined, en: string | null | undefined) {
  if (lang === "en" && en && en.trim()) return en;
  return th ?? null;
}

/** Number and date formats of each language. */
export const LOCALE: Record<Lang, string> = { th: "th-TH", en: "en-GB" };
